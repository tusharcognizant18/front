import React, { useEffect, useState } from 'react';
import { applicationAPI, customerAPI, policyAPI } from '../../utils/api';
import {
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function Dashboard() {
  const [chartData, setChartData] = useState({
    applicationsByType: [],
    yearlyData: [],
    riskMetrics: {}
  });
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalApplications: 0,
    totalPolicies: 0,
    totalRevenue: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    avgRiskScore: 0,
    approvalRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const appsRes = await applicationAPI.getAll();
        const customersRes = await customerAPI.getAll();
        const policiesRes = await policyAPI.getAll();

        const appsList = appsRes.data || [];
        const customers = customersRes.data || [];
        const policies = policiesRes.data || [];

        setApps(appsList);

        // Calculate basic stats
        const pending = appsList.filter(a => a.status === 'pending').length;
        const approved = appsList.filter(a => a.status === 'approved').length;
        const rejected = appsList.filter(a => a.status === 'rejected').length;
        const lowRisk = appsList.filter(a => (a.riskScore || 0) <= 40).length;
        const mediumRisk = appsList.filter(a => (a.riskScore || 0) > 40 && (a.riskScore || 0) <= 70).length;
        const highRisk = appsList.filter(a => (a.riskScore || 0) > 70).length;

        let totalRevenue = 0;
        policies.forEach(p => {
          totalRevenue += p.premium || 0;
        });

        const avgRiskScore = appsList.length > 0
          ? Math.round(appsList.reduce((sum, a) => sum + (a.riskScore || 0), 0) / appsList.length)
          : 0;

        const approvalRate = appsList.length > 0
          ? Math.round((approved / appsList.length) * 100)
          : 0;

        // Applications by Type
        const motorCount = appsList.filter(a => a.productType === 'motor').length;
        const healthCount = appsList.filter(a => a.productType === 'health').length;
        const lifeCount = appsList.filter(a => a.productType === 'life').length;

        const applicationsByType = [
          { name: 'Motor', value: motorCount, fill: '#5968ff' },
          { name: 'Health', value: healthCount, fill: '#22c55e' },
          { name: 'Life', value: lifeCount, fill: '#a855f7' }
        ];

        // Yearly Trend
        const yearlyData = generateYearlyTrends(appsList);

        const riskMetrics = {
          avgRiskScore,
          approvalRate,
          totalApplied: appsList.length,
          highRiskCount: highRisk,
          highRiskPercent: appsList.length > 0 ? Math.round((highRisk / appsList.length) * 100) : 0,
          lowRiskCount: lowRisk,
          mediumRiskCount: mediumRisk
        };

        setChartData({
          applicationsByType: applicationsByType.filter(d => d.value > 0),
          yearlyData,
          riskMetrics
        });

        setStats({
          totalCustomers: customers.length,
          totalApplications: appsList.length,
          totalPolicies: policies.length,
          totalRevenue: totalRevenue,
          pendingApplications: pending,
          approvedApplications: approved,
          rejectedApplications: rejected,
          avgRiskScore,
          approvalRate
        });
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const generateYearlyTrends = (appsList) => {
    const currentYear = new Date().getFullYear();
    const yearlyCount = {};

    // Get last 5 years
    for (let i = 4; i >= 0; i--) {
      const year = currentYear - i;
      yearlyCount[year] = { applications: 0, approved: 0, rejected: 0, pending: 0 };
    }

    appsList.forEach(app => {
      const appliedDate = new Date(app.appliedDate || app.createdAt);
      const year = appliedDate.getFullYear();
      
      if (yearlyCount[year]) {
        yearlyCount[year].applications += 1;
        if (app.status === 'approved') {
          yearlyCount[year].approved += 1;
        } else if (app.status === 'rejected') {
          yearlyCount[year].rejected += 1;
        } else if (app.status === 'pending') {
          yearlyCount[year].pending += 1;
        }
      }
    });

    return Object.keys(yearlyCount).map(year => ({
      year: year.toString(),
      applications: yearlyCount[year].applications,
      approved: yearlyCount[year].approved,
      rejected: yearlyCount[year].rejected,
      pending: yearlyCount[year].pending
    }));
  };

  const exportToExcel = () => {
    if (apps.length === 0) {
      alert('No data to export');
      return;
    }

    let excelContent = '<html><head><meta charset="UTF-8"></head><body>';
    excelContent += '<table border="1" cellpadding="10" style="border-collapse: collapse; width: 100%;font-family: Arial, sans-serif;">';
    excelContent += '<tr style="background-color: #5968ff; color: white; font-weight: bold;">';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Name</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Email</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Status</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Risk Score</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Applied Date</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Premium</th>';
    excelContent += '<th style="border: 1px solid #000; padding: 8px;">Product Type</th>';
    excelContent += '</tr>';

    apps.forEach((app, index) => {
      const bgColor = index % 2 === 0 ? '#ffffff' : '#f8f9ff';
      excelContent += `<tr style="background-color: ${bgColor};">`
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.name || 'N/A'}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.email || 'N/A'}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.status || 'N/A'}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${app.riskScore || 0}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${new Date(app.appliedDate || app.createdAt).toLocaleDateString()}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">₹${(app.premium || 0).toLocaleString()}</td>`;
      excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${(app.productType || '').toUpperCase()}</td>`;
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
                  <td>${(app.productType || '').toUpperCase()}</td>
                  <td>${new Date(app.appliedDate || app.createdAt).toLocaleDateString()}</td>
                  <td>₹${(app.premium || 0).toLocaleString()}</td>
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

  if (loading) return <div className="text-center py-8">Loading dashboard...</div>;

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Business metrics and analytics overview</p>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">Total Customers</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">{stats.totalCustomers}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">Total Applications</p>
            <p className="text-3xl font-bold text-purple-600 mt-1">{stats.totalApplications}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">Total Policies</p>
            <p className="text-3xl font-bold text-green-600 mt-1">{stats.totalPolicies}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">Total Revenue</p>
            <p className="text-2xl font-bold text-orange-600 mt-1">₹{(stats.totalRevenue / 100000).toFixed(1)}L</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">Avg Risk Score</p>
            <p className="text-3xl font-bold text-yellow-600 mt-1">{stats.avgRiskScore}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">Approval Rate</p>
            <p className="text-3xl font-bold text-teal-600 mt-1">{stats.approvalRate}%</p>
          </div>
        </div>
      </div>

      {/* Applications by Type Chart */}
      <div className="card">
        <div className="card-header border-b">
          <h2 className="text-lg font-bold">Applications by Insurance Type</h2>
        </div>
        <div className="card-body flex justify-center">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.applicationsByType}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#5968ff" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Yearly Application Trends Chart */}
      <div className="card">
        <div className="card-header border-b">
          <h2 className="text-lg font-bold">Yearly Application Trends (Last 5 Years)</h2>
        </div>
        <div className="card-body flex justify-center">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.yearlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="applications" fill="#5968ff" />
              <Bar dataKey="approved" fill="#22c55e" />
              <Bar dataKey="rejected" fill="#ef4444" />
              <Bar dataKey="pending" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk Metrics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">Low Risk</p>
            <p className="text-3xl font-bold text-green-600 mt-1">{chartData.riskMetrics.lowRiskCount}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">Medium Risk</p>
            <p className="text-3xl font-bold text-yellow-600 mt-1">{chartData.riskMetrics.mediumRiskCount}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">High Risk</p>
            <p className="text-3xl font-bold text-red-600 mt-1">{chartData.riskMetrics.highRiskCount}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm">High Risk %</p>
            <p className="text-3xl font-bold text-red-600 mt-1">{chartData.riskMetrics.highRiskPercent}%</p>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="card">
        <div className="card-header border-b">
          <h2 className="text-lg font-bold">Export Reports</h2>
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