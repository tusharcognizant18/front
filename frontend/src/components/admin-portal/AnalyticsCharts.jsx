import React, { useEffect, useState } from 'react';
import { applicationAPI, customerAPI } from '../../utils/api';
import { getPremiumValue } from '../../utils/helpers';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function AnalyticsCharts() {
  const [chartData, setChartData] = useState({
    statusData: [],
    riskData: [],
    monthlyData: [],
    riskMetrics: {}
  });
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    const loadChartData = async () => {
      try {
        const appsRes = await applicationAPI.getAll();
        const customersRes = await customerAPI.getAll();
        let appsList = appsRes.data || [];

        setApps(appsList);

        // Status Distribution
        const pending = (appsList || []).filter(a => a.status === 'pending').length;
        const approved = (appsList || []).filter(a => a.status === 'approved').length;
        const rejected = (appsList || []).filter(a => a.status === 'rejected').length;

        const statusData = [
          { name: 'Pending', value: pending, fill: '#5968ff' },
          { name: 'Approved', value: approved, fill: '#22c55e' },
          { name: 'Rejected', value: rejected, fill: '#ef4444' }
        ];

        // Risk Distribution
        const lowRisk = (appsList || []).filter(a => a.riskScore <= 40).length;
        const mediumRisk = (appsList || []).filter(a => a.riskScore > 40 && a.riskScore <= 70).length;
        const highRisk = (appsList || []).filter(a => a.riskScore > 70).length;

        const riskData = [
          { name: 'Low Risk', value: lowRisk, fill: '#22c55e' },
          { name: 'Medium Risk', value: mediumRisk, fill: '#eab308' },
          { name: 'High Risk', value: highRisk, fill: '#ef4444' }
        ];

        // Monthly Trend - Generated from actual application data
        const monthlyData = generateMonthlyTrends(appsList);

        // Calculate Risk Metrics
        const avgRiskScore = appsList.length > 0
          ? Math.round(appsList.reduce((sum, a) => sum + (a.riskScore || 0), 0) / appsList.length)
          : 0;
       
        const approvalRate = appsList.length > 0
          ? Math.round((approved / appsList.length) * 100)
          : 0;

        const riskMetrics = {
          avgRiskScore,
          approvalRate,
          totalApplied: appsList.length,
          highRiskCount: highRisk,
          highRiskPercent: appsList.length > 0 ? Math.round((highRisk / appsList.length) * 100) : 0
        };

        setChartData({
          statusData: statusData.filter(d => d.value > 0),
          riskData: riskData.filter(d => d.value > 0),
          monthlyData,
          riskMetrics
        });
      } catch (err) {
        console.error('Failed to load chart data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadChartData();
  }, []);

  // Generate monthly trends based on actual application dates
  const generateMonthlyTrends = (appsList) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const monthlyCount = {};

    // Initialize all months with 0
    for (let i = 0; i < 12; i++) {
      monthlyCount[monthNames[i]] = { applications: 0, approved: 0 };
    }

    // Count applications and approvals by month
    appsList.forEach(app => {
      const appliedDate = new Date(app.appliedDate || app.createdAt);
      if (appliedDate.getFullYear() === currentYear) {
        const month = monthNames[appliedDate.getMonth()];
        monthlyCount[month].applications += 1;
        if (app.status === 'approved') {
          monthlyCount[month].approved += 1;
        }
      }
    });

    // Convert to array format for chart - only show months with data
    return monthNames
      .map(month => ({
        month,
        applications: monthlyCount[month].applications,
        approved: monthlyCount[month].approved
      }))
      .filter(d => d.applications > 0);
  };

  // Export as CSV (Removed)

  // Export as Excel
  const exportToExcel = () => {
    if (apps.length === 0) {
      alert('No data to export');
      return;
    }

    let excelContent = '<html><head><meta charset="UTF-8"></head><body>';
    excelContent += '<table border="1" cellpadding="10" style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif;">';
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;">';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Name</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Email</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Status</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Risk Score</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Applied Date</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Premium</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Insurance Type</th>';
    excelContent += '</tr>';

    apps.forEach((app, index) => {
      const bgColor = index % 2 === 0 ? '#ffffff' : '#f8f9ff';
      excelContent += `<tr style="background-color: ${bgColor};">`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.name || 'N/A'}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.email || 'N/A'}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.status || 'N/A'}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${app.riskScore || 0}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${new Date(app.appliedDate || app.createdAt).toLocaleDateString()}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">₹${(getPremiumValue(app.premium) || 0).toLocaleString()}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.insuranceType || app.productType || 'N/A'}</td>`;
      excelContent += '</tr>';
    });

    excelContent += '</table></body></html>';

    const blob = new Blob([excelContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `applications-report-${new Date().toISOString().split('T')[0]}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export as PDF
  const exportToPDF = () => {
    if (apps.length === 0) {
      alert('No data to export');
      return;
    }

    const printWindow = window.open('', '', 'width=900,height=700');
    let htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <title>RiskGuard Applications Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; line-height: 1.4; color: #333; }
            .container { padding: 20px; max-width: 100%; }
            .header { text-align: center; border-bottom: 2px solid #5968ff; padding-bottom: 15px; margin-bottom: 20px; }
            .logo { font-size: 24px; font-weight: bold; color: #5968ff; }
            .subtitle { font-size: 14px; color: #666; }
            .date { font-size: 11px; color: #999; }
            
            table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 12px; }
            th { background-color: #5968ff; color: white; padding: 10px; text-align: left; font-weight: bold; }
            td { padding: 8px 10px; border-bottom: 1px solid #ddd; }
            tr:nth-child(even) { background-color: #f8f9ff; }
            
            .status { display: inline-block; padding: 3px 6px; border-radius: 3px; font-size: 10px; font-weight: bold; }
            .pending { background-color: #fff3cd; color: #856404; }
            .approved { background-color: #d4edda; color: #155724; }
            .rejected { background-color: #f8d7da; color: #721c24; }
            
            .footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #ddd; text-align: center; font-size: 10px; color: #999; }
            
            @media print {
              body { margin: 0; padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">RiskGuard Insurance</div>
              <div class="subtitle">Applications Report</div>
              <div class="date">Generated: ${new Date().toLocaleString()}</div>
            </div>
            
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Risk Score</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Premium</th>
                </tr>
              </thead>
              <tbody>
                ${apps.map(app => `<tr>
                  <td>${app.name || 'N/A'}</td>
                  <td>${app.email || 'N/A'}</td>
                  <td><span class="status ${(app.status || 'pending').toLowerCase()}">${(app.status || 'pending').toUpperCase()}</span></td>
                  <td>${app.riskScore || 0}</td>
                  <td>${(app.insuranceType || app.productType || 'N/A').toUpperCase()}</td>
                  <td>${new Date(app.appliedDate || app.createdAt).toLocaleDateString()}</td>
                  <td>₹${(getPremiumValue(app.premium) || 0).toLocaleString()}</td>
                </tr>`).join('')}
              </tbody>
            </table>
            
            <div class="footer">
              <p>&copy; 2026 RiskGuard Insurance. All rights reserved.</p>
              <p>This is a confidential document.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  if (loading) return <div className="text-center py-8">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">Reports & Analytics</h1>
      <p className="text-gray-600">Displaying data for {apps.length} applications</p>

      {/* Status Distribution */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-bold">Application Status Distribution</h2>
        </div>
        <div className="card-body flex justify-center">
          {chartData.statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-600">No status data available</p>
          )}
        </div>
      </div>

      {/* Risk Distribution */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-bold">Risk Score Distribution</h2>
        </div>
        <div className="card-body flex justify-center">
          {chartData.riskData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.riskData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-600">No risk data available</p>
          )}
        </div>
      </div>

      {/* Risk Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm mb-2">Avg Risk Score</p>
            <p className="text-3xl font-bold text-yellow-600">{chartData.riskMetrics.avgRiskScore}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm mb-2">Approval Rate</p>
            <p className="text-3xl font-bold text-green-600">{chartData.riskMetrics.approvalRate}%</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm mb-2">High-Risk Count</p>
            <p className="text-3xl font-bold text-red-600">{chartData.riskMetrics.highRiskCount}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm mb-2">High-Risk Percent</p>
            <p className="text-3xl font-bold text-red-600">{chartData.riskMetrics.highRiskPercent}%</p>
          </div>
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-bold">Monthly Application Trends</h2>
        </div>
        <div className="card-body flex justify-center">
          {chartData.monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="applications" stroke="#5968ff" strokeWidth={2} />
                <Line type="monotone" dataKey="approved" stroke="#22c55e" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-600">No monthly trend data available</p>
          )}
        </div>
      </div>

      {/* Export Options */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-bold">Export Reports</h2>
        </div>
        <div className="card-body">
          <div className="flex gap-2 flex-wrap">
            <button onClick={exportToPDF} className="btn-primary">Export as PDF</button>
            <button onClick={exportToExcel} className="btn-secondary">Export as Excel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
