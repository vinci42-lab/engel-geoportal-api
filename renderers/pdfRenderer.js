const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const BRAND = {
  blue: "#0B3A66",
  lightBlue: "#EAF2F8",
  gray: "#666666",
  lightGray: "#F4F6F8",
  dark: "#222222"
};

const PAGE = {
  margin: 45,
  bottom: 775,
  width: 595.28
};

function render(reportDocument, res) {
  const doc = new PDFDocument({
    size: "A4",
    margin: PAGE.margin,
    bufferPages: true
  });

  const fileName = `ENGEL_RPT_${reportDocument.metadata.reportId}_${reportDocument.resource.code || "reporte"}.pdf`;

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);

  doc.pipe(res);

  renderCoverHeader(doc, reportDocument);
  renderSummary(doc, reportDocument);
  renderAssetData(doc, reportDocument);
  renderActivities(doc, reportDocument);
  renderImages(doc, reportDocument);
  renderSignature(doc, reportDocument);
  renderFooters(doc, reportDocument);

  doc.end();
}

// ==========================================================
// HEADER PRINCIPAL
// ==========================================================

function renderCoverHeader(doc, reportDocument) {
  const logoPath = path.join(__dirname, "../assets/engel-logo.png");

  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, PAGE.margin, 35, { width: 110 });
  } else {
    doc
      .fillColor(BRAND.blue)
      .font("Helvetica-Bold")
      .fontSize(24)
      .text("ENGEL", PAGE.margin, 40);
  }

  doc
    .fillColor(BRAND.dark)
    .font("Helvetica-Bold")
    .fontSize(16)
    .text("REPORTE DE INTERVENCIÓN", 300, 42, {
      width: 250,
      align: "right"
    });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(BRAND.gray)
    .text(`RPT-${new Date(reportDocument.report.compiledAt || Date.now()).getFullYear()}-${String(reportDocument.metadata.reportId).padStart(6, "0")}`, 300, 65, {
      width: 250,
      align: "right"
    });

  doc
    .moveTo(PAGE.margin, 95)
    .lineTo(550, 95)
    .strokeColor(BRAND.blue)
    .lineWidth(1.2)
    .stroke();

  doc.y = 118;
}

// ==========================================================
// RESUMEN
// ==========================================================

function renderSummary(doc, reportDocument) {
  sectionTitle(doc, "Información General");

  const technician =
    findField(reportDocument, "Personale Zernike Panama") ||
    findField(reportDocument, "Personal Zernike Panama") ||
    reportDocument.report.technician ||
    "-";

  twoColumnBox(doc, [
    ["Código", reportDocument.resource.code],
    ["Descripción", reportDocument.resource.description],
    ["Fecha del reporte", formatDate(reportDocument.report.compiledAt)],
    ["Técnico", technician],
    ["Ubicación GPS", formatGps(reportDocument.resource.location)],
    ["Reporte", `RPT-${String(reportDocument.metadata.reportId).padStart(6, "0")}`]
  ]);

  doc.moveDown(1);
}

// ==========================================================
// DATOS DEL ACTIVO
// ==========================================================

function renderAssetData(doc, reportDocument) {
  const fields = reportDocument.resource.fields || [];

  if (!fields.length) {
    return;
  }

  sectionTitle(doc, "Datos del Activo");

  fields.forEach(field => {
    dataRow(doc, field.label, field.value);
  });

  doc.moveDown(1);
}

// ==========================================================
// ACTIVIDADES
// ==========================================================

function renderActivities(doc, reportDocument) {

  if (!reportDocument.sections || !reportDocument.sections.length) {
    return;
  }

  sectionTitle(doc, "Actividades Realizadas");

  reportDocument.sections.forEach(section => {

    ensureSpace(doc, 80);

    doc
      .fillColor(BRAND.blue)
      .font("Helvetica-Bold")
      .fontSize(10.5)
      .text(section.title);

    doc.moveDown(0.35);

    switch (section.category) {

      case "measurement":

        renderValuesTable(doc, section.fields);

        break;

      default:

        section.fields.forEach(field => {

          dataRow(doc, field.label, field.value);

        });

        break;

    }

    doc.moveDown(0.8);

  });

}
// ==========================================================
// IMÁGENES
// ==========================================================

function renderImages(doc, reportDocument) {
  const images = reportDocument.images || [];

  if (!images.length) {
    return;
  }

  doc.addPage();
  renderPageTop(doc, "Fotografías");

  const colW = 235;
  const imgW = 220;
  const imgH = 155;
  let x = PAGE.margin;
  let y = doc.y;

  images.forEach((image, index) => {
    try {
      if (y + imgH + 45 > PAGE.bottom) {
        doc.addPage();
        renderPageTop(doc, "Fotografías");
        x = PAGE.margin;
        y = doc.y;
      }

      const cleanBase64 = image.base64.includes(",")
        ? image.base64.split(",")[1]
        : image.base64;

      const buffer = Buffer.from(cleanBase64, "base64");

      doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .fillColor(BRAND.dark)
        .text(image.label || `Foto ${index + 1}`, x, y, {
          width: colW
        });

      doc.image(buffer, x, y + 16, {
        fit: [imgW, imgH]
      });

      if (x === PAGE.margin) {
        x = PAGE.margin + 260;
      } else {
        x = PAGE.margin;
        y += imgH + 55;
      }
    } catch {
      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor(BRAND.gray)
        .text(`${image.label || "Foto"}: imagen no disponible`, x, y);
    }
  });

  doc.y = y + imgH + 60;
}

// ==========================================================
// FIRMA
// ==========================================================

function renderSignature(doc, reportDocument) {
  const signature = reportDocument.signature;

  if (!signature || !signature.points || !signature.points.length) {
    return;
  }

  ensureSpace(doc, 210);

  sectionTitle(doc, "Firma del Cliente");

  const boxX = PAGE.margin;
  const boxY = doc.y + 5;
  const boxW = 505;
  const boxH = 135;

  doc
    .roundedRect(boxX, boxY, boxW, boxH, 4)
    .strokeColor(BRAND.gray)
    .lineWidth(0.7)
    .stroke();

  drawSignature(doc, signature.points, boxX, boxY, boxW, boxH);

  doc
    .font("Helvetica")
    .fontSize(8)
    .fillColor(BRAND.gray)
    .text("Firma registrada digitalmente en ENGEL.", boxX, boxY + boxH + 8);

  doc.y = boxY + boxH + 35;
}

// ==========================================================
// FOOTER
// ==========================================================

function renderFooters(doc, reportDocument) {
  const range = doc.bufferedPageRange();

  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);

    doc
      .moveTo(PAGE.margin, 795)
      .lineTo(550, 795)
      .strokeColor("#DDDDDD")
      .lineWidth(0.5)
      .stroke();

    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(BRAND.gray)
      .text("Documento generado automáticamente por ENGEL GeoPortal.", PAGE.margin, 805, {
        width: 330
      });

    doc
      .font("Helvetica")
      .fontSize(7.5)
      .fillColor(BRAND.gray)
      .text(`Página ${i + 1} de ${range.count}`, 450, 805, {
        width: 100,
        align: "right"
      });
  }
}

// ==========================================================
// HELPERS VISUALES
// ==========================================================

function sectionTitle(doc, text) {
  ensureSpace(doc, 50);

  doc
    .fillColor(BRAND.blue)
    .font("Helvetica-Bold")
    .fontSize(12)
    .text(text);

  doc.moveDown(0.25);

  doc
    .rect(PAGE.margin, doc.y, 505, 1.5)
    .fillColor(BRAND.blue)
    .fill();

  doc.moveDown(0.7);
}

function renderPageTop(doc, title) {
  doc
    .fillColor(BRAND.blue)
    .font("Helvetica-Bold")
    .fontSize(13)
    .text("ENGEL GeoPortal", PAGE.margin, 38);

  doc
    .fillColor(BRAND.dark)
    .font("Helvetica-Bold")
    .fontSize(12)
    .text(title, 300, 38, {
      width: 250,
      align: "right"
    });

  doc
    .moveTo(PAGE.margin, 62)
    .lineTo(550, 62)
    .strokeColor(BRAND.blue)
    .lineWidth(1)
    .stroke();

  doc.y = 85;
}

function twoColumnBox(doc, rows) {
  const startX = PAGE.margin;
  const startY = doc.y;
  const boxW = 505;
  const rowH = 24;

  doc
    .roundedRect(startX, startY, boxW, Math.ceil(rows.length / 2) * rowH + 18, 5)
    .fillColor(BRAND.lightGray)
    .fill();

  doc.y = startY + 12;

  for (let i = 0; i < rows.length; i += 2) {
    const y = doc.y;
    renderPair(doc, startX + 15, y, rows[i][0], rows[i][1]);

    if (rows[i + 1]) {
      renderPair(doc, startX + 265, y, rows[i + 1][0], rows[i + 1][1]);
    }

    doc.y = y + rowH;
  }

  doc.y = startY + Math.ceil(rows.length / 2) * rowH + 28;
}

function renderPair(doc, x, y, label, value) {
  doc
    .fillColor(BRAND.gray)
    .font("Helvetica")
    .fontSize(8)
    .text(label, x, y, { width: 90 });

  doc
    .fillColor(BRAND.dark)
    .font("Helvetica-Bold")
    .fontSize(9)
    .text(value || "-", x + 92, y, { width: 145 });
}

function dataRow(doc, label, value) {
  ensureSpace(doc, 22);

  const y = doc.y;

  doc
    .fillColor(BRAND.gray)
    .font("Helvetica")
    .fontSize(8.8)
    .text(label, PAGE.margin, y, {
      width: 205
    });

  doc
    .fillColor(BRAND.dark)
    .font("Helvetica-Bold")
    .fontSize(8.8)
    .text(value || "-", PAGE.margin + 220, y, {
      width: 285
    });

  doc.y = y + 18;
}

function renderValuesTable(doc, fields) {
  const x = PAGE.margin;
  const w1 = 330;
  const w2 = 170;
  const rowH = 20;

  ensureSpace(doc, 45);

  doc
    .rect(x, doc.y, w1 + w2, rowH)
    .fillColor(BRAND.lightBlue)
    .fill();

  doc
    .fillColor(BRAND.blue)
    .font("Helvetica-Bold")
    .fontSize(8.8)
    .text("Parámetro", x + 8, doc.y + 6, { width: w1 });

  doc
    .text("Valor", x + w1 + 8, doc.y + 6, { width: w2 - 16, align: "right" });

  doc.y += rowH;

  fields.forEach(field => {
    ensureSpace(doc, rowH + 5);

    const y = doc.y;

    doc
      .rect(x, y, w1 + w2, rowH)
      .strokeColor("#E1E1E1")
      .lineWidth(0.4)
      .stroke();

    doc
      .fillColor(BRAND.dark)
      .font("Helvetica")
      .fontSize(8.5)
      .text(field.label, x + 8, y + 6, { width: w1 });

    doc
      .font("Helvetica-Bold")
      .text(field.value || "-", x + w1 + 8, y + 6, {
        width: w2 - 16,
        align: "right"
      });

    doc.y = y + rowH;
  });

  doc.moveDown(0.6);
}

function ensureSpace(doc, needed) {
  if (doc.y + needed > PAGE.bottom) {
    doc.addPage();
    renderPageTop(doc, "Reporte de Intervención");
  }
}

// ==========================================================
// HELPERS DATOS
// ==========================================================

function formatDate(value) {
  if (!value) return "-";

  try {
    return new Date(value).toLocaleString("es-PA");
  } catch {
    return value;
  }
}

function formatGps(location) {
  if (!location) return "-";
  return `${location.latitude || "-"}, ${location.longitude || "-"}`;
}

function findField(reportDocument, label) {
  for (const section of reportDocument.sections || []) {
    for (const field of section.fields || []) {
      if (field.label && field.label.toLowerCase() === label.toLowerCase()) {
        return field.value;
      }
    }
  }

  return null;
}

function drawSignature(doc, points, boxX, boxY, boxW, boxH) {
  const bounds = getSignatureBounds(points);

  if (!bounds) return;

  const padding = 18;
  const scaleX = (boxW - padding * 2) / bounds.width;
  const scaleY = (boxH - padding * 2) / bounds.height;
  const scale = Math.min(scaleX, scaleY);

  doc.save();

  doc.translate(
    boxX + padding - bounds.minX * scale,
    boxY + padding - bounds.minY * scale
  );

  let drawing = false;

  points.forEach(point => {
    if (point.IsEmpty) {
      drawing = false;
      return;
    }

    const x = point.X * scale;
    const y = point.Y * scale;

    if (!drawing) {
      doc.moveTo(x, y);
      drawing = true;
    } else {
      doc.lineTo(x, y);
    }
  });

  doc
    .strokeColor(BRAND.dark)
    .lineWidth(1)
    .stroke();

  doc.restore();
}

function getSignatureBounds(points) {
  const valid = points.filter(point => !point.IsEmpty);

  if (!valid.length) return null;

  const xs = valid.map(point => point.X);
  const ys = valid.map(point => point.Y);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    minX,
    maxX,
    minY,
    maxY,
    width: maxX - minX || 1,
    height: maxY - minY || 1
  };
}

module.exports = {
  render
};