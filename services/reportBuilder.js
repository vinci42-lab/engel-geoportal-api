// ==========================================================
// ENGEL GeoPortal
// Report Builder
// Costruisce il ReportDocument ufficiale ENGEL
// ==========================================================

const resourcesService = require("./resourcesService");
const CategoryResolver = require("./report/CategoryResolver");

async function build(resourceId, reportId) {

  const resource = await resourcesService.getGeoResourceById(resourceId);

  console.log("RESOURCE PDF:", JSON.stringify(resource, null, 2));

  const report = await resourcesService.getReportById(resourceId, reportId);

  if (!resource) {
    throw new Error("RESOURCE_NOT_FOUND");
  }

  if (!report) {
    throw new Error("REPORT_NOT_FOUND");
  }

  const reportDocument = {

    metadata: {

      version: "1.0",

      generatedAt: new Date().toISOString(),

      resourceId: resourceId,

      reportId: reportId

    },

    resource: normalizeResource(resource),

    report: normalizeReport(report),

    sections: normalizeSections(report),

    images: normalizeImages(report),

    signature: normalizeSignature(report),

    attachments: normalizeAttachments(report)

  };

  return reportDocument;

}

// ----------------------------------------------------------
// Normalizza i dati della risorsa
// ----------------------------------------------------------

function normalizeResource(resource) {

  return {

    code: resource.code || null,

    description: resource.description || null,

    category: resource.category || null,

    type: resource.displayType || resource.type || null,

    company: resource.company || null,

    location: {

      latitude: resource.latitude || resource.location?.latitude || null,

      longitude: resource.longitude || resource.location?.longitude || null

    },

    fields: normalizeResourceFields(resource)

  };

}

// ----------------------------------------------------------
// Description Template / dati generali risorsa
// ----------------------------------------------------------

function normalizeResourceFields(resource) {

  const fields = [];

  if (resource.descriptionData && Array.isArray(resource.descriptionData.fields)) {

    resource.descriptionData.fields.forEach((field) => {

      fields.push({

        section: field.section || null,

        label: field.label || field.name || "Campo",

        value: formatValue(field.value),

        order: field.order || null

      });

    });

  }

  if (resource.datiImpianto && typeof resource.datiImpianto === "object") {

    Object.entries(resource.datiImpianto).forEach(([key, value]) => {

      fields.push({

        section: null,

        label: key,

        value: formatValue(value),

        order: null

      });

    });

  }

  if (resource.fields && Array.isArray(resource.fields)) {

    resource.fields.forEach((field) => {

      fields.push({

        section: field.section || null,

        label: field.label || field.name || "Campo",

        value: formatValue(field.value),

        order: field.order || null

      });

    });

  }

  return fields;

}

// ----------------------------------------------------------
// Normalizza informazioni generali del report
// ----------------------------------------------------------

function normalizeReport(report) {

  return {

    template: report.templateName || report.template || null,

    technician: report.compiledBy || report.technician || null,

    compiledAt: report.compiledAt || report.date || null,

    status: report.status || null

  };

}

// ----------------------------------------------------------
// Normalizza i container del report in sezioni
// ----------------------------------------------------------

function normalizeSections(report) {

  const sourceSections = report.structure || report.containers || [];

  if (!Array.isArray(sourceSections)) {

    return [];

  }

  return sourceSections

    .filter(item => item.isContainer === true)

    .map(container => {

      return {

        title: container.label || "Sezione",

        category: CategoryResolver.resolve(container),

        fields: normalizeStructureFields(container.children || [])

      };

    });

}
function normalizeStructureFields(fields) {

  if (!fields || !Array.isArray(fields)) {
    return [];
  }

  return fields.map(field => {

    return {

      label: field.label || "Campo",

      value: formatValue(field.value),

      type: field.type || null

    };

  });

}

// ----------------------------------------------------------
// Normalizza i campi di ogni sezione
// ----------------------------------------------------------

function normalizeFields(fields) {

  if (!fields || !Array.isArray(fields)) {
    return [];
  }

  return fields.map((field) => {

    return {

      label: field.label || field.name || "Campo",

      value: formatValue(field.value),

      type: field.type || null

    };

  });

}

// ----------------------------------------------------------
// Normalizza immagini / fotografie
// ----------------------------------------------------------

function normalizeImages(report) {

  const sourceImages = report.photos || report.images || [];

  if (!Array.isArray(sourceImages)) {
    return [];
  }

  return sourceImages

    .filter(image =>
      image.base64 ||
      image.base64Data ||
      image.data ||
      image.content
    )

    .map((image, index) => {

      return {

        index: index + 1,

        label:
          image.note ||
          image.label ||
          image.name ||
          `Foto ${index + 1}`,

        mimeType:
          image.mimeType ||
          image.type ||
          "image/jpeg",

        base64:
          image.base64 ||
          image.base64Data ||
          image.data ||
          image.content,

        size: image.size || null,

        note: image.note || null

      };

    });

}

// ----------------------------------------------------------
// Normalizza firma
// ----------------------------------------------------------

function normalizeSignature(report) {

  const signatureNode = findSignatureNode(report.structure || []);

  if (!signatureNode || !signatureNode.signature) {
    return null;
  }

  return {

    type: "svg-points",

    label: signatureNode.label || "Firma",

    points: signatureNode.signature.points || null

  };

}

function findSignatureNode(nodes) {

  if (!Array.isArray(nodes)) {
    return null;
  }

  for (const node of nodes) {

    if (node.signature) {
      return node;
    }

    const found = findSignatureNode(node.children || []);

    if (found) {
      return found;
    }

  }

  return null;

}
// ----------------------------------------------------------
// Allegati futuri
// ----------------------------------------------------------

function normalizeAttachments(report) {

  if (!report.attachments || !Array.isArray(report.attachments)) {
    return [];
  }

  return report.attachments.map((attachment, index) => {

    return {

      index: index + 1,

      name:
        attachment.name ||
        attachment.filename ||
        `Allegato ${index + 1}`,

      mimeType: attachment.mimeType || null,

      url: attachment.url || null

    };

  });

}

// ----------------------------------------------------------
// Formattazione valori
// ----------------------------------------------------------

function formatValue(value) {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "-";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);

}

// ----------------------------------------------------------
// Export
// ----------------------------------------------------------

module.exports = {

  build

};