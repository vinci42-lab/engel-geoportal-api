// ==========================================================
// ENGEL Corporate Report
// Layout Engine
// Unico responsabile di margini, posizione verticale e cambio pagina
// ==========================================================

const theme = require("./theme");

function createLayout(doc) {
  return {
    doc,

    margin: theme.page.margin,
    width: 505,
    top: 45,
    bottom: 780,
    y: 115,

    ensureSpace(height) {
      if (this.y + height > this.bottom) {
        this.newPage();
      }
    },

    newPage() {
      this.doc.addPage();
      this.y = this.top;
    },

    move(value) {
      this.y += value;
    },

    line(height = 1.4) {
      this.doc
        .rect(this.margin, this.y, this.width, height)
        .fillColor(theme.colors.secondary)
        .fill();

      this.y += height;
    }
  };
}

module.exports = {
  createLayout
};