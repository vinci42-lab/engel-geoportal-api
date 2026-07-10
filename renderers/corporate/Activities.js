const theme = require("./theme");

function render(doc, reportDocument, layout) {
  const sections = Array.isArray(reportDocument.sections)
    ? reportDocument.sections
    : [];

  layout.ensureSpace(90);

  sectionTitle(doc, layout, "2. Actividades Realizadas");

  if (sections.length === 0) {
    doc
      .fillColor(theme.colors.muted)
      .font(theme.font.regular)
      .fontSize(9)
      .text("No se registraron actividades realizadas en este reporte.", layout.margin, layout.y, {
        width: layout.width
      });

    layout.move(30);
    return;
  }

  sections.forEach(function(section) {
    renderSection(doc, layout, section);
  });
}

function sectionTitle(doc, layout, text) {
  doc
    .fillColor(theme.colors.primary)
    .font(theme.font.bold)
    .fontSize(12)
    .text(text, layout.margin, layout.y);

  layout.move(20);

  layout.line();

  layout.move(14);
}

function renderSection(doc, layout, section) {
  const fields = Array.isArray(section.fields) ? section.fields : [];

  const sectionHeight = 34 + fields.length * 18 + 14;

  layout.ensureSpace(Math.min(sectionHeight, 120));

  const x = layout.margin;
  const y = layout.y;
  const w = layout.width;

  doc
    .roundedRect(x, y, w, 24, 5)
    .fillColor(theme.colors.background)
    .fill();

  doc
    .fillColor(theme.colors.primary)
    .font(theme.font.bold)
    .fontSize(10)
    .text(section.title || "Sección", x + 14, y + 7, {
      width: w - 28
    });

  layout.y = y + 34;

  fields.forEach(function(field) {
    renderField(doc, layout, field);
  });

  layout.move(14);
}

function renderField(doc, layout, field) {
  layout.ensureSpace(22);

  const x = layout.margin + 14;
  const y = layout.y;

  const label = field.label || "-";
  const value =
    field.value === null || field.value === undefined || field.value === ""
      ? "-"
      : String(field.value);

  doc
    .fillColor(theme.colors.muted)
    .font(theme.font.regular)
    .fontSize(8)
    .text(label, x, y, {
      width: 190
    });

  doc
    .fillColor(theme.colors.text)
    .font(theme.font.bold)
    .fontSize(8.5)
    .text(value, x + 205, y, {
      width: 280
    });

  layout.y = y + 18;
}

module.exports = {
  render
};