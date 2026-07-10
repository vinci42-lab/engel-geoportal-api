// ==========================================================
// ENGEL GeoPortal
// ReportBuilder
// ENGEL Report Interpreter
//
// Ricostruisce un report ENGEL a partire da:
// - evento compilato
// - template
// - definizione dei campi del template
// - valori compilati nel report
// ==========================================================

function decodeSignature(value) {
  if (!value) {
    return null;
  }

  try {
    const decoded = Buffer.from(value, "base64").toString("utf8");
    const points = JSON.parse(decoded);

    if (!Array.isArray(points)) {
      return null;
    }

    return {
      points: points
    };

  } catch (error) {
    return null;
  }
}

function buildReport(event, template, templateFields, reportValues, photos = []) {
  const valuesMap = new Map();

  reportValues.forEach(item => {
    valuesMap.set(String(item.fkField), item.value);
  });

  const fieldsByParent = new Map();

  templateFields.forEach(field => {
    const parentKey = field.fkParent === null ? "root" : String(field.fkParent);

    if (!fieldsByParent.has(parentKey)) {
      fieldsByParent.set(parentKey, []);
    }

    fieldsByParent.get(parentKey).push(field);
  });

  function buildNode(field) {
    const children = fieldsByParent.get(String(field.id)) || [];
    const value = valuesMap.get(String(field.id)) || null;

const node = {
  id: field.id,
  label: field.fieldName,
  type: field.fkFieldType,
  isContainer: Boolean(field.isContainer),
  order: field.ordinatore,
  value: value,
  children: children.map(buildNode)
};

if (String(field.fkFieldType) === "12" && value) {
  node.signature = decodeSignature(value);
}

return node;
  }

  const rootFields = fieldsByParent.get("root") || [];

 return {
  id: event.id,
  resourceId: event.fkImpianto,
  templateId: event.fkTemplate,
  templateName: template ? template.descrizione : null,
  compiledAt: event.dataCompilazione,
  compiledBy: event.utenteCompilazione,

  structure: rootFields.map(buildNode),

  photos: photos.map(photo => ({
    id: photo.id,
    type: photo.type,
    base64: photo.base64Data,
    size: photo.size,
    note: photo.note
  }))
};
}

module.exports = {
  buildReport
};