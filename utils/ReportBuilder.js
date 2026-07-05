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

function buildReport(event, template, templateFields, reportValues) {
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

    return {
      id: field.id,
      label: field.fieldName,
      type: field.fkFieldType,
      isContainer: Boolean(field.isContainer),
      order: field.ordinatore,
      value: valuesMap.get(String(field.id)) || null,
      children: children.map(buildNode)
    };
  }

  const rootFields = fieldsByParent.get("root") || [];

  return {
    id: event.id,
    resourceId: event.fkImpianto,
    templateId: event.fkTemplate,
    templateName: template ? template.descrizione : null,
    compiledAt: event.dataCompilazione,
    compiledBy: event.utenteCompilazione,
    structure: rootFields.map(buildNode)
  };
}

module.exports = {
  buildReport
};