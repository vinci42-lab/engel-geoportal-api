const theme = require("../theme");

function ensureSpace(doc, needed) {
  if (doc.y + needed > theme.page.bottom) {
    doc.addPage();
    doc.y = 70;
  }
}

function line(doc, y) {
  doc
    .moveTo(theme.page.margin, y)
    .lineTo(550, y)
    .strokeColor(theme.colors.border)
    .lineWidth(0.6)
    .stroke();
}

module.exports = {
  ensureSpace,
  line
};