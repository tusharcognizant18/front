import React, { useEffect, useState } from 'react';
import { applicationAPI, riskReportAPI } from '../../utils/api';
import { getPremiumValue } from '../../utils/helpers';

export default function RiskReports() {
  const [applications, setApplications] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportGeneratedTime, setReportGeneratedTime] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await applicationAPI.getAll();
      const apps = response.data || [];
      setApplications(apps);
      generateReports(apps);
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateReports = (apps) => {
    // 1. Risk Distribution Analysis
    const riskDistribution = {
      low: apps.filter(a => (a.riskScore || 0) <= 33).length,
      medium: apps.filter(a => (a.riskScore || 0) > 33 && (a.riskScore || 0) <= 66).length,
      high: apps.filter(a => (a.riskScore || 0) > 66).length
    };

    // 2. Underwriting Trends
    const statusDistribution = {
      pending: apps.filter(a => a.status === 'pending').length,
      approved: apps.filter(a => a.status === 'approved').length,
      rejected: apps.filter(a => a.status === 'rejected').length
    };

    // 3. Product Type Distribution
    const productDistribution = {};
    apps.forEach(app => {
      const type = app.productType || 'unknown';
      productDistribution[type] = (productDistribution[type] || 0) + 1;
    });

    // 4. High-Risk Segments
    const highRiskSegments = apps
      .filter(a => (a.riskScore || 0) > 66)
      .map(a => ({
        name: a.name,
        email: a.email,
        riskScore: a.riskScore,
        type: a.productType,
        status: a.status,
        reason: identifyRiskReason(a)
      }));

    // 5. Fraud Pattern Detection
    const suspiciousPatterns = detectFraudPatterns(apps);

    // 6. Metrics
    const totalApplications = apps.length;
    const averageRiskScore = totalApplications > 0 
      ? Math.round(apps.reduce((sum, a) => sum + (a.riskScore || 0), 0) / totalApplications)
      : 0;
    const approvalRate = totalApplications > 0 
      ? Math.round((statusDistribution.approved / totalApplications) * 100)
      : 0;
    const rejectionRate = totalApplications > 0 
      ? Math.round((statusDistribution.rejected / totalApplications) * 100)
      : 0;

    // Use existing generated time if available, otherwise create new one
    const generatedTime = reportGeneratedTime || new Date().toISOString();
    if (!reportGeneratedTime) {
      setReportGeneratedTime(generatedTime);
    }

    const reportData = {
      reportID: `RPT-${Date.now()}`,
      generatedDate: generatedTime,
      metrics: {
        averageRiskScore,
        approvalRate,
        rejectionRate,
        totalApplications,
        pendingApplications: statusDistribution.pending
      },
      riskDistribution,
      statusDistribution,
      productDistribution,
      highRiskSegments,
      fraudPatterns: suspiciousPatterns,
      summary: {
        totalHighRisk: highRiskSegments.length,
        totalSuspicious: suspiciousPatterns.length,
        criticalAlerts: generateCriticalAlerts(highRiskSegments, suspiciousPatterns)
      }
    };

    setReports([reportData]);
    setSelectedReport(reportData);
  };

  const identifyRiskReason = (app) => {
    const reasons = [];
    if ((app.riskScore || 0) > 70) reasons.push('Very High Risk Score');
    if (app.status === 'pending' && new Date().getTime() - new Date(app.createdAt).getTime() > 7 * 24 * 60 * 60 * 1000) 
      reasons.push('Long Pending');
    if (app.productType === 'motor' && (app.riskScore || 0) > 50) 
      reasons.push('Motor High Risk');
    return reasons.length > 0 ? reasons.join(', ') : 'Routine Review';
  };

  const detectFraudPatterns = (apps) => {
    const suspiciousApps = [];
    
    apps.forEach(app => {
      let suspicionScore = 0;

      // Multiple applications from same email
      const sameEmailCount = apps.filter(a => a.email === app.email).length;
      if (sameEmailCount > 1) suspicionScore += 20;

      // Multiple applications from same phone
      const samePhoneCount = apps.filter(a => a.phone === app.phone).length;
      if (samePhoneCount > 1) suspicionScore += 15;

      // High risk score + recent application
      const appDate = new Date(app.createdAt || app.appliedDate);
      const daysOld = (new Date() - appDate) / (1000 * 60 * 60 * 24);
      if ((app.riskScore || 0) > 70 && daysOld < 7) suspicionScore += 25;

      // Large claim history
      if (app.previousClaims && parseInt(app.previousClaims) > 2) suspicionScore += 30;

      if (suspicionScore >= 30) {
        suspiciousApps.push({
          name: app.name,
          email: app.email,
          phone: app.phone,
          riskScore: app.riskScore,
          suspicionScore,
          flags: generateFlags(app, sameEmailCount, samePhoneCount)
        });
      }
    });

    return suspiciousApps;
  };

  const generateFlags = (app, sameEmailCount, samePhoneCount) => {
    const flags = [];
    if (sameEmailCount > 1) flags.push(`${sameEmailCount} applications from same email`);
    if (samePhoneCount > 1) flags.push(`${samePhoneCount} applications from same phone`);
    if ((app.riskScore || 0) > 70) flags.push('High Risk Score');
    if (app.previousClaims && parseInt(app.previousClaims) > 2) flags.push(`Multiple Claims: ${app.previousClaims}`);
    return flags;
  };

  const generateCriticalAlerts = (highRiskSegments, fraudPatterns) => {
    const alerts = [];
    if (highRiskSegments.length > 5) alerts.push(`${highRiskSegments.length} high-risk applications detected`);
    if (fraudPatterns.length > 2) alerts.push(`${fraudPatterns.length} suspicious patterns identified`);
    if (highRiskSegments.some(s => s.status === 'pending')) alerts.push('High-risk applications pending review');
    return alerts;
  };

  const downloadReportAsHTML = () => {
    if (!selectedReport) return;

    const htmlContent = generateHTMLReport(selectedReport);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `risk-report-${selectedReport.reportID}.html`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  const saveReportToDatabase = async (report) => {
    try {
      // Update the generated time only on export
      const newGeneratedTime = new Date().toISOString();
      setReportGeneratedTime(newGeneratedTime);
      
      const reportData = {
        reportID: `RPT-${Date.now()}`,
        generatedDate: newGeneratedTime,
        metrics: {
          averageRiskScore: report.metrics.averageRiskScore,
          approvalRate: report.metrics.approvalRate
        }
      };

      await riskReportAPI.create(reportData);
      
      // Update the selected report with new timestamp
      const updatedReport = {
        ...selectedReport,
        reportID: reportData.reportID,
        generatedDate: newGeneratedTime
      };
      setSelectedReport(updatedReport);
      
      alert('Report saved successfully to database');
    } catch (err) {
      console.error('Failed to save report:', err);
      alert('Report exported but could not save to database');
    }
  };

  const downloadReportAsExcel = () => {
    if (!selectedReport) return;

    let excelContent = '<html><head><meta charset="UTF-8"></head><body>';
    excelContent += '<table border="1" cellpadding="10" style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif;">';
    
    // Header
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;">';
    excelContent += '<th colspan="2" style="padding: 12px; font-size: 14px;">RISK REPORT - ' + selectedReport.reportID + '</th>';
    excelContent += '</tr>';
    excelContent += '<tr style="background-color: #f0f0f0;"><td colspan="2" style="padding: 8px;">Generated: ' + new Date(selectedReport.generatedDate).toLocaleString() + '</td></tr>';

    // Key Metrics
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;"><td colspan="2">KEY METRICS</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #f8f9ff;">Average Risk Score</td><td style="padding: 8px; text-align: right; font-weight: bold;">' + selectedReport.metrics.averageRiskScore + '</td></tr>';
    excelContent += '<tr><td style="padding: 8px;">Approval Rate</td><td style="padding: 8px; text-align: right; font-weight: bold;">' + selectedReport.metrics.approvalRate + '%</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #f8f9ff;">Rejection Rate</td><td style="padding: 8px; text-align: right; font-weight: bold;">' + selectedReport.metrics.rejectionRate + '%</td></tr>';
    excelContent += '<tr><td style="padding: 8px;">Total Applications</td><td style="padding: 8px; text-align: right; font-weight: bold;">' + selectedReport.metrics.totalApplications + '</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #f8f9ff;">Pending Applications</td><td style="padding: 8px; text-align: right; font-weight: bold;">' + selectedReport.metrics.pendingApplications + '</td></tr>';

    // Risk Distribution
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;"><td colspan="2">RISK DISTRIBUTION</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #d4edda;">Low Risk</td><td style="padding: 8px; text-align: right; font-weight: bold; background: #d4edda;">' + selectedReport.riskDistribution.low + '</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #fff3cd;">Medium Risk</td><td style="padding: 8px; text-align: right; font-weight: bold; background: #fff3cd;">' + selectedReport.riskDistribution.medium + '</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #f8d7da;">High Risk</td><td style="padding: 8px; text-align: right; font-weight: bold; background: #f8d7da;">' + selectedReport.riskDistribution.high + '</td></tr>';

    // Underwriting Trends
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;"><td colspan="2">UNDERWRITING TRENDS</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #d4edda;">Approved</td><td style="padding: 8px; text-align: right; font-weight: bold; background: #d4edda;">' + selectedReport.statusDistribution.approved + '</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #fff3cd;">Pending</td><td style="padding: 8px; text-align: right; font-weight: bold; background: #fff3cd;">' + selectedReport.statusDistribution.pending + '</td></tr>';
    excelContent += '<tr><td style="padding: 8px; background: #f8d7da;">Rejected</td><td style="padding: 8px; text-align: right; font-weight: bold; background: #f8d7da;">' + selectedReport.statusDistribution.rejected + '</td></tr>';

    // Critical Alerts
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;"><td colspan="2">CRITICAL ALERTS (' + selectedReport.summary.criticalAlerts.length + ')</td></tr>';
    if (selectedReport.summary.criticalAlerts.length > 0) {
      selectedReport.summary.criticalAlerts.forEach((alert, idx) => {
        excelContent += '<tr><td colspan="2" style="padding: 8px; background: #f8d7da;">' + alert + '</td></tr>';
      });
    } else {
      excelContent += '<tr><td colspan="2" style="padding: 8px;">No critical alerts</td></tr>';
    }

    // High-Risk Segments
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;"><td colspan="2">HIGH-RISK SEGMENTS (' + selectedReport.highRiskSegments.length + ')</td></tr>';
    if (selectedReport.highRiskSegments.length > 0) {
      selectedReport.highRiskSegments.forEach(segment => {
        excelContent += '<tr style="background: #f8d7da;"><td style="padding: 8px; font-weight: bold;">' + segment.name + ' (' + segment.riskScore + ')</td><td style="padding: 8px;">' + segment.email + '</td></tr>';
        excelContent += '<tr><td colspan="2" style="padding: 8px; background: #fff9f9;">Reason: ' + segment.reason + '</td></tr>';
      });
    } else {
      excelContent += '<tr><td colspan="2" style="padding: 8px;">No high-risk segments</td></tr>';
    }

    // Fraud Patterns
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;"><td colspan="2">FRAUD PATTERNS (' + selectedReport.fraudPatterns.length + ')</td></tr>';
    if (selectedReport.fraudPatterns.length > 0) {
      selectedReport.fraudPatterns.forEach(pattern => {
        excelContent += '<tr style="background: #ffe6e6;"><td style="padding: 8px; font-weight: bold;">' + pattern.name + ' (Suspicion: ' + pattern.suspicionScore + ')</td><td style="padding: 8px;">' + pattern.email + '</td></tr>';
        excelContent += '<tr><td colspan="2" style="padding: 8px; background: #fff9f9;">Flags: ' + pattern.flags.join(', ') + '</td></tr>';
      });
    } else {
      excelContent += '<tr><td colspan="2" style="padding: 8px;">No suspicious patterns detected</td></tr>';
    }

    excelContent += '</table>';
    excelContent += '<p style="margin-top: 20px; font-size: 11px; color: #999;">© 2026 RiskGuard Insurance. Confidential Document - For Management Review Only</p>';
    excelContent += '</body></html>';

    const blob = new Blob([excelContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `risk-report-${selectedReport.reportID}-${new Date().toISOString().split('T')[0]}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 100);

    // Save report to database
    saveReportToDatabase(selectedReport);
  };

  const downloadReportAsPDF = () => {
    if (!selectedReport) return;

    const printWindow = window.open('', '', 'width=1200,height=800');
    const htmlContent = generateHTMLReport(selectedReport);
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      // Auto-close after print dialog
      setTimeout(() => {
        printWindow.close();
      }, 500);
    }, 250);

    // Save report to database
    saveReportToDatabase(selectedReport);
  };

  const generateHTMLReport = (report) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Risk Report - ${report.reportID}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; color: #333; padding: 20px; }
          .container { max-width: 1200px; margin: 0 auto; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #5968ff; padding-bottom: 20px; }
          .logo { font-size: 28px; font-weight: bold; color: #5968ff; }
          .subtitle { font-size: 14px; color: #666; margin-top: 5px; }
          .date { font-size: 12px; color: #999; margin-top: 5px; }
          
          .section { margin: 30px 0; }
          .section-title { font-size: 18px; font-weight: bold; color: #5968ff; margin-bottom: 15px; border-left: 4px solid #5968ff; padding-left: 10px; }
          
          .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin: 20px 0; }
          .metric-card { background: #f8f9ff; padding: 20px; border-radius: 8px; border-left: 4px solid #5968ff; }
          .metric-label { font-size: 12px; color: #666; text-transform: uppercase; }
          .metric-value { font-size: 32px; font-weight: bold; color: #5968ff; margin-top: 10px; }
          
          .chart-container { margin: 20px 0; }
          .chart-bar { display: flex; align-items: center; margin: 10px 0; }
          .chart-label { width: 120px; font-size: 14px; }
          .chart-bar-fill { height: 30px; background: linear-gradient(90deg, #5968ff, #7b8fff); border-radius: 4px; min-width: 50px; display: flex; align-items: center; padding: 0 10px; color: white; font-weight: bold; margin-right: 10px; }
          .chart-value { font-size: 14px; color: #333; }
          
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background: #5968ff; color: white; padding: 12px; text-align: left; font-size: 14px; }
          td { padding: 12px; border-bottom: 1px solid #ddd; font-size: 13px; }
          tr:nth-child(even) { background: #f8f9ff; }
          
          .alert { padding: 15px; margin: 10px 0; border-radius: 4px; border-left: 4px solid; }
          .alert-warning { background: #fff3cd; border-color: #ffc107; color: #856404; }
          .alert-danger { background: #f8d7da; border-color: #dc3545; color: #721c24; }
          
          .risk-badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
          .risk-low { background: #d4edda; color: #155724; }
          .risk-medium { background: #fff3cd; color: #856404; }
          .risk-high { background: #f8d7da; color: #721c24; }
          
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; font-size: 12px; color: #999; }
          
          @media print {
            body { margin: 0; padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">RiskGuard Insurance</div>
            <div class="subtitle">Risk Distribution & Underwriting Analysis Report</div>
            <div class="date">Report ID: ${report.reportID} | Generated: ${new Date(report.generatedDate).toLocaleString()}</div>
          </div>
          
          <div class="section">
            <div class="section-title">Critical Alerts</div>
            ${report.summary.criticalAlerts.length > 0 
              ? report.summary.criticalAlerts.map(alert => `<div class="alert alert-danger">${alert}</div>`).join('')
              : '<p style="color: #666;">No critical alerts at this time.</p>'
            }
          </div>
          
          <div class="section">
            <div class="section-title">Key Metrics</div>
            <div class="metrics">
              <div class="metric-card">
                <div class="metric-label">Avg Risk Score</div>
                <div class="metric-value">${report.metrics.averageRiskScore}</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Approval Rate</div>
                <div class="metric-value">${report.metrics.approvalRate}%</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Rejection Rate</div>
                <div class="metric-value">${report.metrics.rejectionRate}%</div>
              </div>
              <div class="metric-card">
                <div class="metric-label">Total Applications</div>
                <div class="metric-value">${report.metrics.totalApplications}</div>
              </div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">Risk Distribution</div>
            <div class="chart-container">
              <div class="chart-bar">
                <div class="chart-label">Low Risk</div>
                <div class="chart-bar-fill" style="width: ${(report.riskDistribution.low / report.metrics.totalApplications) * 100}%">${report.riskDistribution.low}</div>
                <div class="chart-value">${Math.round((report.riskDistribution.low / report.metrics.totalApplications) * 100)}%</div>
              </div>
              <div class="chart-bar">
                <div class="chart-label">Medium Risk</div>
                <div class="chart-bar-fill" style="width: ${(report.riskDistribution.medium / report.metrics.totalApplications) * 100}%">${report.riskDistribution.medium}</div>
                <div class="chart-value">${Math.round((report.riskDistribution.medium / report.metrics.totalApplications) * 100)}%</div>
              </div>
              <div class="chart-bar">
                <div class="chart-label">High Risk</div>
                <div class="chart-bar-fill" style="width: ${(report.riskDistribution.high / report.metrics.totalApplications) * 100}%; background: linear-gradient(90deg, #dc3545, #ff6b6b);">${report.riskDistribution.high}</div>
                <div class="chart-value">${Math.round((report.riskDistribution.high / report.metrics.totalApplications) * 100)}%</div>
              </div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">Underwriting Trends</div>
            <div class="chart-container">
              <div class="chart-bar">
                <div class="chart-label">Approved</div>
                <div class="chart-bar-fill" style="width: ${(report.statusDistribution.approved / report.metrics.totalApplications) * 100}%; background: linear-gradient(90deg, #28a745, #51cf66);">${report.statusDistribution.approved}</div>
                <div class="chart-value">${Math.round((report.statusDistribution.approved / report.metrics.totalApplications) * 100)}%</div>
              </div>
              <div class="chart-bar">
                <div class="chart-label">Pending</div>
                <div class="chart-bar-fill" style="width: ${(report.statusDistribution.pending / report.metrics.totalApplications) * 100}%; background: linear-gradient(90deg, #ffc107, #ffd43b);">${report.statusDistribution.pending}</div>
                <div class="chart-value">${Math.round((report.statusDistribution.pending / report.metrics.totalApplications) * 100)}%</div>
              </div>
              <div class="chart-bar">
                <div class="chart-label">Rejected</div>
                <div class="chart-bar-fill" style="width: ${(report.statusDistribution.rejected / report.metrics.totalApplications) * 100}%; background: linear-gradient(90deg, #dc3545, #ff6b6b);">${report.statusDistribution.rejected}</div>
                <div class="chart-value">${Math.round((report.statusDistribution.rejected / report.metrics.totalApplications) * 100)}%</div>
              </div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">High-Risk Segments (${report.highRiskSegments.length})</div>
            ${report.highRiskSegments.length > 0 
              ? `<table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Risk Score</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${report.highRiskSegments.slice(0, 20).map(segment => `
                      <tr>
                        <td>${segment.name}</td>
                        <td>${segment.email}</td>
                        <td><span class="risk-badge risk-high">${segment.riskScore}</span></td>
                        <td>${(segment.type || 'N/A').toUpperCase()}</td>
                        <td>${segment.status}</td>
                        <td>${segment.reason}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>`
              : '<p style="color: #666;">No high-risk segments identified.</p>'
            }
          </div>
          
          <div class="section">
            <div class="section-title">Fraud Pattern Detection (${report.fraudPatterns.length})</div>
            ${report.fraudPatterns.length > 0 
              ? `<table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Risk Score</th>
                      <th>Suspicion Score</th>
                      <th>Flags</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${report.fraudPatterns.map(pattern => `
                      <tr>
                        <td>${pattern.name}</td>
                        <td>${pattern.email}</td>
                        <td>${pattern.phone}</td>
                        <td><span class="risk-badge risk-high">${pattern.riskScore}</span></td>
                        <td><span class="risk-badge risk-high">${pattern.suspicionScore}</span></td>
                        <td>${pattern.flags.join('<br>')}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>`
              : '<p style="color: #666;">No suspicious fraud patterns detected.</p>'
            }
          </div>
          
          <div class="footer">
            <p>&copy; 2026 RiskGuard Insurance. Confidential Document - For Management Review Only</p>
            <p>This report was automatically generated and should be reviewed by authorized personnel.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  if (loading) {
    return <div className="p-6 text-center">Loading risk analysis...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Risk Reports</h1>
            <p className="text-gray-600 text-sm mt-1">Comprehensive risk assessment and underwriting analysis dashboard</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={downloadReportAsExcel}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-semibold shadow-sm"
            >
              Export Excel
            </button>
            <button
              onClick={downloadReportAsPDF}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-semibold shadow-sm"
            >
              Export PDF
            </button>
          </div>
        </div>
      </div>

      {selectedReport && (
        <div className="px-8 py-6 space-y-6">
          {/* Critical Alerts */}
          {selectedReport.summary.criticalAlerts.length > 0 && (
            <div className="bg-white rounded-lg border border-red-200 p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 text-base mb-4 uppercase text-xs tracking-wide">Critical Alerts</h3>
              <ul className="space-y-2">
                {selectedReport.summary.criticalAlerts.map((alert, idx) => (
                  <li key={idx} className="text-gray-800 text-sm flex items-start gap-3">
                    <span className="text-red-600 font-bold mt-0.5">•</span>
                    <span>{alert}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Key Metrics */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition">
              <label className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Average Risk Score</label>
              <p className="text-4xl font-bold text-blue-600 mt-3">{selectedReport.metrics.averageRiskScore}</p>
              <p className="text-xs text-gray-500 mt-2">Scale: 0-100</p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition">
              <label className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Approval Rate</label>
              <p className="text-4xl font-bold text-gray-900 mt-3">{selectedReport.metrics.approvalRate}%</p>
              <p className="text-xs text-gray-500 mt-2">{selectedReport.statusDistribution.approved} approved</p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition">
              <label className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Rejection Rate</label>
              <p className="text-4xl font-bold text-gray-900 mt-3">{selectedReport.metrics.rejectionRate}%</p>
              <p className="text-xs text-gray-500 mt-2">{selectedReport.statusDistribution.rejected} rejected</p>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition">
              <label className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Pending Applications</label>
              <p className="text-4xl font-bold text-gray-900 mt-3">{selectedReport.metrics.pendingApplications}</p>
              <p className="text-xs text-gray-500 mt-2">Awaiting decision</p>
            </div>
          </div>

          {/* Risk Distribution Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h2 className="text-base font-bold text-gray-900 mb-6 uppercase text-xs tracking-wide">Risk Distribution Analysis</h2>
            <div className="space-y-5">
              {['low', 'medium', 'high'].map(level => {
                const count = selectedReport.riskDistribution[level];
                const percentage = Math.round((count / selectedReport.metrics.totalApplications) * 100);
                const colors = {
                  low: { bar: 'bg-blue-600', text: 'text-blue-600' },
                  medium: { bar: 'bg-gray-400', text: 'text-gray-600' },
                  high: { bar: 'bg-red-600', text: 'text-red-600' }
                };
                return (
                  <div key={level}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-gray-900 text-sm capitalize">{level} Risk</span>
                      <span className="font-bold text-gray-900 text-sm">{count} applications ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div className={`${colors[level].bar} h-full transition-all`} style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Underwriting Trends Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <h2 className="text-base font-bold text-gray-900 mb-6 uppercase text-xs tracking-wide">Underwriting Trends</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Approved Applications</p>
                <p className="text-3xl font-bold text-gray-900 mt-3">{selectedReport.statusDistribution.approved}</p>
                <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${(selectedReport.statusDistribution.approved / selectedReport.metrics.totalApplications) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Pending Applications</p>
                <p className="text-3xl font-bold text-gray-900 mt-3">{selectedReport.statusDistribution.pending}</p>
                <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gray-400 h-2 rounded-full"
                    style={{ width: `${(selectedReport.statusDistribution.pending / selectedReport.metrics.totalApplications) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Rejected Applications</p>
                <p className="text-3xl font-bold text-gray-900 mt-3">{selectedReport.statusDistribution.rejected}</p>
                <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-red-600 h-2 rounded-full"
                    style={{ width: `${(selectedReport.statusDistribution.rejected / selectedReport.metrics.totalApplications) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* High-Risk Segments Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-base font-bold text-gray-900 uppercase text-xs tracking-wide">High-Risk Segments</h2>
              <span className="bg-gray-200 text-gray-900 px-2.5 py-1 rounded text-xs font-bold">
                {selectedReport.highRiskSegments.length}
              </span>
            </div>
            {selectedReport.highRiskSegments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 text-sm">Name</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 text-sm">Email</th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-900 text-sm">Risk Score</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 text-sm">Type</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-900 text-sm">Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.highRiskSegments.map((segment, idx) => (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50 transition">
                        <td className="px-4 py-3 font-semibold text-gray-900 text-sm">{segment.name}</td>
                        <td className="px-4 py-3 text-gray-600 text-sm">{segment.email}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="bg-red-100 text-red-700 px-2.5 py-1 rounded font-bold text-xs">
                            {segment.riskScore}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-sm">
                          <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-semibold">
                            {segment.type?.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-xs">{segment.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8 text-sm">No high-risk segments identified</p>
            )}
          </div>

          {/* Fraud Pattern Detection Section */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-base font-bold text-gray-900 uppercase text-xs tracking-wide">Fraud Pattern Detection</h2>
              <span className="bg-gray-200 text-gray-900 px-2.5 py-1 rounded text-xs font-bold">
                {selectedReport.fraudPatterns.length}
              </span>
            </div>
            {selectedReport.fraudPatterns.length > 0 ? (
              <div className="space-y-4">
                {selectedReport.fraudPatterns.map((pattern, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 text-sm">{pattern.name}</p>
                        <p className="text-xs text-gray-600 mt-1">{pattern.email}</p>
                        <p className="text-xs text-gray-600">{pattern.phone}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-1">Suspicion Score</p>
                        <p className="text-2xl font-bold text-red-600">{pattern.suspicionScore}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-2">Risk Score</p>
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold inline-block">
                          {pattern.riskScore}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-2">Flags</p>
                        <div className="flex flex-wrap gap-2">
                          {pattern.flags.map((flag, i) => (
                            <span key={i} className="bg-gray-200 text-gray-800 px-2 py-1 rounded text-xs font-semibold">
                              {flag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8 text-sm">No suspicious fraud patterns detected</p>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 pt-6 text-center text-xs text-gray-500">
            <p>RiskGuard Insurance - Confidential Document for Management Review Only</p>
            <p className="mt-1">Report generated on {new Date(selectedReport.generatedDate).toLocaleDateString()}</p>
          </div>
        </div>
      )}
    </div>
  );
}
