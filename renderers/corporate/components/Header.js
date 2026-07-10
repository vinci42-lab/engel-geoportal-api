const theme = require("../theme");
const { line } = require("../helpers/layout");

function render(doc, reportDocument) {
  const x = theme.page.margin;
  const y = 34;

  renderLogo(doc, x, y);

  doc
    .fillColor(theme.colors.text)
    .font(theme.font.bold)
    .fontSize(15)
    .text("REPORTE DE INTERVENCIÓN", 300, 38, {
      width: 250,
      align: "right",
      lineBreak: false
    });

  const year = new Date(reportDocument.report.compiledAt || Date.now()).getFullYear();
  const reportCode = `RPT-${year}-${String(reportDocument.metadata.reportId).padStart(6, "0")}`;

  doc
    .fillColor(theme.colors.muted)
    .font(theme.font.regular)
    .fontSize(8.5)
    .text(reportCode, 300, 62, {
      width: 250,
      align: "right",
      lineBreak: false
    });

  doc
    .fillColor(theme.colors.primary)
    .font(theme.font.bold)
    .fontSize(8)
    .text(reportDocument.report.template || "Corporate Report", 300, 78, {
      width: 250,
      align: "right",
      lineBreak: false
    });

  line(doc, 98);

  doc.y = 115;
}

function renderLogo(doc, x, y) {
  doc
    .circle(x + 17, y + 17, 16)
    .fillColor(theme.colors.primary)
    .fill();

  doc
    .circle(x + 17, y + 17, 7)
    .fillColor(theme.colors.white)
    .fill();

  doc
    .moveTo(x + 17, y + 33)
    .lineTo(x + 25, y + 49)
    .lineTo(x + 9, y + 49)
    .closePath()
    .fillColor(theme.colors.primary)
    .fill();

  doc
    .fillColor(theme.colors.primary)
    .font(theme.font.bold)
    .fontSize(22)
    .text("ENGEL", x + 45, y + 2, {
      lineBreak: false
    });

  doc
    .fillColor(theme.colors.muted)
    .font(theme.font.regular)
    .fontSize(8.5)
    .text("Field Intelligence Platform", x + 47, y + 28, {
      lineBreak: false
    });
}

module.exports = {
  render
};