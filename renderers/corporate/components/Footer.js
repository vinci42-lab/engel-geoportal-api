const theme = require("../theme");

function render(doc, pageNumber, totalPages) {
  const x = theme.page.margin;
  const y = 742;
  const w = 505;

  doc.save();

  doc
    .rect(x, y, w, 1)
    .fillColor(theme.colors.secondary)
    .fill();

  doc
    .fillColor(theme.colors.muted)
    .font(theme.font.regular)
    .fontSize(7.5)
    .text("www.engel-geoportal.com", x, y + 10, {
      width: 180,
      align: "left",
      lineBreak: false
    });

  doc
    .fillColor(theme.colors.muted)
    .font(theme.font.regular)
    .fontSize(7.5)
    .text(`Página ${pageNumber} de ${totalPages}`, x + 180, y + 10, {
      width: 145,
      align: "center",
      lineBreak: false
    });

  doc
    .fillColor(theme.colors.muted)
    .font(theme.font.regular)
    .fontSize(7.5)
    .text("ENGEL Corporate Report", x + 325, y + 10, {
      width: 180,
      align: "right",
      lineBreak: false
    });

  doc.restore();
}

module.exports = {
  render
};