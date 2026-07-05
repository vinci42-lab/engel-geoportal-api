// ==========================================================
// ENGEL GeoPortal
// EngelTemplateParser
// Legge i campi dei template ENGEL salvati in JSON
// ==========================================================

function flattenTemplateFields(templateJson) {
  const fields = [];

  if (!Array.isArray(templateJson)) {
    return fields;
  }

  templateJson.forEach(section => {
    const sectionName = section.fieldName || "General";

    if (!Array.isArray(section.childs)) return;

    section.childs.forEach(child => {
      if (!child.fieldName) return;
      if (child.value === undefined || child.value === null || child.value === "") return;

      fields.push({
        section: sectionName,
        name: child.fieldName,
        value: child.value,
        order: child.ordinatore || 0
      });
    });
  });

  return fields.sort((a, b) => a.order - b.order);
}

function getDisplayFields(templateJson) {
  return flattenTemplateFields(templateJson).filter(field =>
    field.name !== "GPS Latitud" &&
    field.name !== "GPS Longitud"
  );
}

module.exports = {
  flattenTemplateFields,
  getDisplayFields
};