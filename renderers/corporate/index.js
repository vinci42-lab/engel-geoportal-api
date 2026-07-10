const PDFDocument = require("pdfkit");

const Header = require("./components/Header");
const Footer = require("./components/Footer");
const Summary = require("./components/Summary");
const Activities = require("./Activities");
const { createLayout } = require("./layout");

function render(reportDocument, res) {
  const doc = new PDFDocument({
    size: "A4",
    margin: 45,
    bufferPages: true,
    autoFirstPage: false
  });

  const fileName = `ENGEL_Corporate_${reportDocument.metadata.reportId}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

  doc.pipe(res);

  doc.addPage();

  Header.render(doc, reportDocument);

  const layout = createLayout(doc);

  Summary.render(doc, reportDocument, layout);
  Activities.render(doc, reportDocument, layout);

  addFooters(doc);

  doc.end();
}

function addFooters(doc) {
  const range = doc.bufferedPageRange();
  const totalPages = range.count;

  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(range.start + i);
    Footer.render(doc, i + 1, totalPages);
  }
}

module.exports = {
  render
};