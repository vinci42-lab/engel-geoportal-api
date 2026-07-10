// ==========================================================
// ENGEL GeoPortal
// GeoResourceMapper
// ==========================================================

const EngelTemplateParser = require("./EngelTemplateParser");

function toGeoResource(row) {
  let descriptionFields = [];

  try {
    const templateJson = row.datiImpianto ? JSON.parse(row.datiImpianto) : [];
    descriptionFields = EngelTemplateParser.getDisplayFields(templateJson);
  } catch (error) {
    descriptionFields = [];
  }

  return {
    id: row.id,
    code: row.code,
    description: row.description,
    templates: row.templates,

    resource: {
      id: row.id,
      code: row.code,
      description: row.description,
      templates: row.templates,
      typeId: row.templateId,
      type: row.displayType || row.type
    },

    descriptionData: {
      fields: descriptionFields
    },

    location: {
      latitude: row.latitude,
      longitude: row.longitude
    },

    visualization: {
      icon: row.icon || "📍",
      color: row.color || "#1565C0",
      layer: row.category,
      category: row.category,
      visible: row.visible !== false
    },

    lastReport: row.lastReportId
      ? {
          id: row.lastReportId,
          compiledAt: row.lastReportCompiledAt,
          compiledBy: row.lastReportCompiledBy
        }
      : null
  };
}

function toGeoResourceList(rows) {
  return rows.map(toGeoResource);
}

module.exports = {
  toGeoResource,
  toGeoResourceList
};