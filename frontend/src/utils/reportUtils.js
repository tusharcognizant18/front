import axios from 'axios';

const API_BASE = 'http://localhost:3001';

// Create report in database
export const createReport = async (reportData) => {
  try {
    const response = await axios.post(`${API_BASE}/riskReports`, {
      id: Date.now(),
      ...reportData,
      createdAt: new Date().toISOString()
    });
    return response.data;
  } catch (err) {
    console.error('Failed to save report:', err);
    throw err;
  }
};

// Get all reports
export const getAllReports = async () => {
  try {
    const response = await axios.get(`${API_BASE}/riskReports`);
    return response.data || [];
  } catch (err) {
    console.error('Failed to fetch reports:', err);
    return [];
  }
};

// Delete report
export const deleteReport = async (reportId) => {
  try {
    await axios.delete(`${API_BASE}/riskReports/${reportId}`);
  } catch (err) {
    console.error('Failed to delete report:', err);
    throw err;
  }
};

// Export to Excel and save report
export const exportToExcelWithStorage = async (apps, reportName) => {
  if (apps.length === 0) {
    alert('No data to export');
    return;
  }

  try {
    // Create report in database
    const reportData = {
      name: reportName || `Applications Report - ${new Date().toLocaleDateString()}`,
      type: 'applications',
      format: 'excel',
      recordCount: apps.length,
      summary: {
        total: apps.length,
        pending: apps.filter(a => a.status === 'pending').length,
        approved: apps.filter(a => a.status === 'approved').length,
        rejected: apps.filter(a => a.status === 'rejected').length
      },
      data: apps
    };

    await createReport(reportData);
    alert('Report saved to database successfully!');

    // Also download the file
    exportToExcel(apps);
  } catch (err) {
    console.error('Failed to save report:', err);
    alert('Report saved locally but could not store in database');
    // Still download even if database save fails
    exportToExcel(apps);
  }
};

// Export to Excel (download only)
export const exportToExcel = (apps) => {
  if (apps.length === 0) {
    alert('No data to export');
    return;
  }

  let excelContent = `<html><head><meta charset="UTF-8"></head><body>`;
  excelContent += `<table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%;">`;
  excelContent += `<tr style="background-color: #5968ff; color: white;">`;
  excelContent += `<th style="border: 1px solid #ddd; padding: 8px;">Name</th>`;
  excelContent += `<th style="border: 1px solid #ddd; padding: 8px;">Email</th>`;
  excelContent += `<th style="border: 1px solid #ddd; padding: 8px;">Status</th>`;
  excelContent += `<th style="border: 1px solid #ddd; padding: 8px;">Risk Score</th>`;
  excelContent += `<th style="border: 1px solid #ddd; padding: 8px;">Type</th>`;
  excelContent += `<th style="border: 1px solid #ddd; padding: 8px;">Applied Date</th>`;
  excelContent += `<th style="border: 1px solid #ddd; padding: 8px;">Premium</th>`;
  excelContent += `</tr>`;

  apps.forEach(app => {
    excelContent += `<tr>`;
    excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.name || 'N/A'}</td>`;
    excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.email || 'N/A'}</td>`;
    excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${app.status || 'N/A'}</td>`;
    excelContent += `<td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${app.riskScore || 0}</td>`;
    excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${new Date(app.appliedDate || app.createdAt).toLocaleDateString()}</td>`;
    excelContent += `<td style="border: 1px solid #ddd; padding: 8px;">${(app.productType || '').toUpperCase()}</td>`;
    excelContent += `<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">₹${(app.premium || 0).toLocaleString()}</td>`;
    excelContent += `</tr>`;
  });

  excelContent += `</table></body></html>`;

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
