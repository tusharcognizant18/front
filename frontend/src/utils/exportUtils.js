/**
 * Export utility for generating PDF and Excel exports
 * Handles common export logic across components
 */

export const generatePDFTemplate = (data) => {
  const { title, subtitle, content, tableData = null } = data;
  
  const tableHTML = tableData ? `
    <table>
      <thead>
        <tr>
          ${tableData.headers.map(h => `<th>${h}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${tableData.rows.map(row => `
          <tr>
            ${row.map(cell => `<td>${cell}</td>`).join('')}
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : '';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .container { max-width: 900px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 3px solid #003366; padding-bottom: 20px; margin-bottom: 30px; }
          .title { font-size: 28px; font-weight: bold; color: #003366; margin-bottom: 5px; }
          .subtitle { font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 12px; }
          th { background-color: #5968ff; color: white; padding: 10px; text-align: left; font-weight: bold; }
          td { padding: 8px 10px; border-bottom: 1px solid #ddd; }
          tr:nth-child(even) { background-color: #f8f9ff; }
          .footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #ddd; text-align: center; font-size: 10px; color: #999; }
          @media print { body { margin: 0; padding: 0; } }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="title">${title}</div>
            <div class="subtitle">${subtitle}</div>
            <div class="date">Generated: ${new Date().toLocaleString()}</div>
          </div>
          ${content || tableHTML}
          <div class="footer">
            <p>&copy; 2024 RiskGuard Insurance Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;
};

export const downloadPDF = (htmlContent, filename) => {
  const newWindow = window.open();
  newWindow.document.write(htmlContent);
  newWindow.document.close();
  setTimeout(() => {
    newWindow.print();
    newWindow.close();
  }, 250);
};

export const downloadExcel = (csvContent, filename) => {
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.xlsx`;
  link.click();
  window.URL.revokeObjectURL(url);
};

export const formatCellValue = (value) => {
  if (typeof value === 'string' && value.includes(',')) {
    return `"${value}"`;
  }
  return value || '';
};
