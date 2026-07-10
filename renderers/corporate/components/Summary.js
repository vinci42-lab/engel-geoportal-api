const theme = require("../theme");

function render(doc, reportDocument, layout) {
  const resourceFields = Array.isArray(reportDocument.resource.fields)
    ? reportDocument.resource.fields
    : [];

  layout.ensureSpace(190);

  sectionTitle(doc, layout, "1. Información General");

  const rows = [
    ["Código", reportDocument.resource.code],
    ["Descripción", reportDocument.resource.description],
    ["Tipo", reportDocument.resource.type],
    ["Fecha del reporte", formatDate(reportDocument.report.compiledAt)],
    ["Técnico", findTechnician(reportDocument)],
    ["Ubicación GPS", formatGps(reportDocument.resource.location)],
    ["ID del reporte", reportDocument.metadata.reportId]
  ];

  summaryBox(doc, layout, rows);

  if (resourceFields.length > 0) {
    layout.move(16);
    resourceProfileBox(doc, layout, resourceFields);
  }

  layout.move(20);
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

function summaryBox(doc, layout, rows) {
  const x = layout.margin;
  const y = layout.y;
  const w = layout.width;
  const rowH = 28;
  const h = Math.ceil(rows.length / 2) * rowH + 20;

  layout.ensureSpace(h + 10);

  doc
    .roundedRect(x, y, w, h, 6)
    .fillColor(theme.colors.background)
    .fill();

  let rowY = y + 13;

  for (let i = 0; i < rows.length; i += 2) {
    pair(doc, x + 18, rowY, rows[i][0], rows[i][1]);

    if (rows[i + 1]) {
      pair(doc, x + 270, rowY, rows[i + 1][0], rows[i + 1][1]);
    }

    rowY += rowH;
  }

  layout.y = y + h;
}

function resourceProfileBox(doc, layout, fields) {
  const x = layout.margin;
  const w = layout.width;
  const rowH = 22;
  const titleH = 26;
  const h = titleH + fields.length * rowH + 14;

  layout.ensureSpace(h + 10);

  doc
    .roundedRect(x, layout.y, w, h, 6)
    .fillColor("#F7F9FB")
    .fill();

  doc
    .fillColor(theme.colors.primary)
    .font(theme.font.bold)
    .fontSize(10)
    .text("Datos de la instalación", x + 16, layout.y + 10, {
      width: w - 32
    });

  let y = layout.y + titleH + 8;

  fields
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .forEach((field) => {
      doc
        .fillColor(theme.colors.muted)
        .font(theme.font.regular)
        .fontSize(8)
        .text(field.label || "-", x + 18, y, {
          width: 150
        });

      doc
        .fillColor(theme.colors.text)
        .font(theme.font.bold)
        .fontSize(8.5)
        .text(field.value || "-", x + 180, y, {
          width: 300
        });

      y += rowH;
    });

  layout.y += h;
}

function pair(doc, x, y, label, value) {
  doc
    .fillColor(theme.colors.muted)
    .font(theme.font.regular)
    .fontSize(8)
    .text(label, x, y, { width: 95 });

  doc
    .fillColor(theme.colors.text)
    .font(theme.font.bold)
    .fontSize(9)
    .text(value || "-", x + 96, y, { width: 130 });
}

function findTechnician(reportDocument) {
  for (const section of reportDocument.sections || []) {
    for (const field of section.fields || []) {
      const label = (field.label || "").toLowerCase();

      if (
        label.includes("zernike") ||
        label.includes("técnico") ||
        label.includes("tecnico")
      ) {
        return field.value;
      }
    }
  }

  return reportDocument.report.technician || "-";
}

function formatGps(location) {
  if (!location) return "-";
  return `${location.latitude || "-"}, ${location.longitude || "-"}`;
}

function formatDate(value) {
  if (!value) return "-";

  try {
    return new Date(value).toLocaleString("es-PA");
  } catch {
    return value;
  }
}

module.exports = {
  render
};