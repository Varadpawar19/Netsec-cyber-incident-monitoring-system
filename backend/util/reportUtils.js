const PDFDocument = require('pdfkit');

// --- CSV GENERATOR ---
const generateCSV = (reports, res) => {
  // 1. Define the headers (Title added as the 2nd column)
  const headers = [
    'Report ID',
    'Title',          // <--- ADDED
    'Incident Type',
    'Threat Level',
    'Date',
    'Location',
    'Status',
    'Description'
  ];

  // 2. Map the data to rows
  const csvRows = reports.map(report => {
    return [
      report.Report_ID,
      `"${(report.Title || '').replace(/"/g, '""')}"`, // Escape quotes for CSV
      report.Incident_Type,
      report.Threat_Level,
      new Date(report.Date).toLocaleDateString(),
      `"${(report.Location || '').replace(/"/g, '""')}"`,
      report.Status,
      `"${(report.Description || '').replace(/"/g, '""')}"`
    ].join(',');
  });

  // 3. Combine headers and rows
  const csvString = [headers.join(','), ...csvRows].join('\n');

  // 4. Send Response
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=reports.csv');
  res.status(200).send(csvString);
};

// --- PDF GENERATOR ---
const generatePDF = (reports, res) => {
  const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' }); // Landscape for more space

  // Set headers for download
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=reports.pdf');

  doc.pipe(res);

  // -- TITLE HEADER --
  doc.fontSize(20).text('Incident Reports', { align: 'center' });
  doc.moveDown();

  // -- TABLE CONFIGURATION --
  // X coordinates for columns
  const tableTop = 100;
  const colX = {
    id: 30,
    title: 100,      // <--- ADDED COLUMN X Position
    type: 250,
    level: 380,
    date: 460,
    loc: 540
  };
  
  let y = tableTop;

  // -- TABLE HEADERS --
  doc.fontSize(10).font('Helvetica-Bold');
  drawRow(doc, y, colX, {
    Report_ID: 'ID',
    Title: 'TITLE',  // <--- ADDED HEADER
    Incident_Type: 'TYPE',
    Threat_Level: 'LEVEL',
    Date: 'DATE',
    Location: 'LOCATION'
  });
  
  generateHr(doc, y + 15);
  y += 30;

  // -- TABLE ROWS --
  doc.font('Helvetica').fontSize(9);

  reports.forEach((report) => {
    // Check for page break
    if (y > doc.page.height - 50) {
      doc.addPage({ layout: 'landscape' });
      y = 50; // Reset Y for new page
    }

    drawRow(doc, y, colX, report);
    
    // Add a light line separator
    generateHr(doc, y + 15);
    
    y += 25;
  });

  doc.end();
};

// Helper to draw a single row
function drawRow(doc, y, colX, item) {
  doc.text(item.Report_ID || '', colX.id, y, { width: 60, lineBreak: false });
  
  // Title Column (Truncate if too long)
  doc.text(item.Title || 'No Title', colX.title, y, { width: 140, ellipsis: true });

  doc.text(item.Incident_Type || '', colX.type, y, { width: 120, ellipsis: true });
  doc.text(item.Threat_Level || '', colX.level, y, { width: 70 });
  
  const dateStr = item.Date instanceof Date ? item.Date.toLocaleDateString() : item.Date;
  doc.text(dateStr || '', colX.date, y, { width: 70 });
  
  doc.text(item.Location || '', colX.loc, y, { width: 150, ellipsis: true });
}

// Helper to draw horizontal line
function generateHr(doc, y) {
  doc.strokeColor('#aaaaaa')
     .lineWidth(1)
     .moveTo(30, y)
     .lineTo(770, y) // landscape width is around 800
     .stroke();
}

module.exports = { generatePDF, generateCSV };