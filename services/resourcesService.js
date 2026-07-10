const { getConnection } = require("../db");
const GeoResourceMapper = require("../utils/GeoResourceMapper");
const ReportBuilder = require("../utils/ReportBuilder");

async function getGeoResources() {
  const pool = await getConnection();

  const result = await pool.request().query(`
    WITH all_fields AS (
        SELECT
            i.id,
            i.codice AS code,
            i.descrizione AS description,
            i.templates,
            i.datiImpianto,
            root.fieldName AS fieldName,
            root.value AS value
        FROM dbo.t_aziendeImpianti i
        CROSS APPLY OPENJSON(i.datiImpianto)
        WITH (
            fieldName NVARCHAR(100),
            value NVARCHAR(100)
        ) root
        WHERE i.datiImpianto IS NOT NULL
          AND i.dataCancellazione IS NULL
          AND i.templates IS NOT NULL

        UNION ALL

        SELECT
            i.id,
            i.codice AS code,
            i.descrizione AS description,
            i.templates,
            i.datiImpianto,
            child.fieldName AS fieldName,
            child.value AS value
        FROM dbo.t_aziendeImpianti i
        CROSS APPLY OPENJSON(i.datiImpianto)
        WITH (
            childs NVARCHAR(MAX) AS JSON
        ) root
        CROSS APPLY OPENJSON(root.childs)
        WITH (
            fieldName NVARCHAR(100),
            value NVARCHAR(100)
        ) child
        WHERE i.datiImpianto IS NOT NULL
          AND i.dataCancellazione IS NULL
          AND i.templates IS NOT NULL
    ),

    geo_resources AS (
        SELECT
            id,
            code,
            description,
            templates,
            datiImpianto,

            TRY_CAST(MAX(CASE 
                WHEN fieldName IN ('GPS Latitud', 'Latitud') 
                THEN value 
            END) AS FLOAT) AS latitude,

            -ABS(TRY_CAST(MAX(CASE 
    WHEN fieldName IN ('GPS Longitud', 'Longitud') 
    THEN value 
END) AS FLOAT)) AS longitude
        FROM all_fields
        GROUP BY
            id,
            code,
            description,
            templates,
            datiImpianto
        HAVING
            MAX(CASE 
                WHEN fieldName IN ('GPS Latitud', 'Latitud') 
                THEN value 
            END) IS NOT NULL
            AND MAX(CASE 
                WHEN fieldName IN ('GPS Longitud', 'Longitud') 
                THEN value 
            END) IS NOT NULL
    )

    SELECT
        gr.id,
        gr.code,
        gr.description,
        gr.templates,
        gr.datiImpianto,

        cfg.fkTemplate AS templateId,
        CAST(cfg.fkTemplate AS NVARCHAR(50)) AS type,
        cfg.label AS displayType,
        cfg.category,
        cfg.icon,
        cfg.color,
        cfg.visible,

        gr.latitude,
        gr.longitude,

        lastReport.id AS lastReportId,
        lastReport.dataCompilazione AS lastReportCompiledAt,
        lastReport.utenteCompilazione AS lastReportCompiledBy

    FROM geo_resources gr

    OUTER APPLY (
        SELECT TOP 1
            v.fkTemplate,
            v.label,
            v.category,
            v.icon,
            v.color,
            v.visible
        FROM (VALUES
            (56,  N'Analizador', N'Instrumentación', N'🧪', N'#1565C0', 1),
            (140, N'Árbol',      N'Áreas verdes',    N'🌳', N'#2E7D32', 1)
        ) v(fkTemplate, label, category, icon, color, visible)
        WHERE v.visible = 1
          AND v.fkTemplate IN (
              SELECT TRY_CAST(TRIM(value) AS INT)
              FROM STRING_SPLIT(gr.templates, ',')
          )
        ORDER BY v.fkTemplate
    ) cfg

    OUTER APPLY (
        SELECT TOP 1
            e.id,
            e.dataCompilazione,
            e.utenteCompilazione
        FROM dbo.t_aziendeImpiantiEventi e
        WHERE e.fkImpianto = gr.id
          AND e.dataCancellazione IS NULL
        ORDER BY e.dataCompilazione DESC
    ) lastReport

    WHERE cfg.fkTemplate IS NOT NULL
    ORDER BY gr.description;
  `);

  return GeoResourceMapper.toGeoResourceList(result.recordset);
}

// ==========================================================
// Restituisce una singola GeoResource
// ==========================================================

async function getGeoResourceById(id) {
  const resources = await getGeoResources();

  return resources.find(resource => String(resource.id) === String(id)) || null;
}

// ==========================================================
// Restituisce lo storico dei report di una risorsa
// ==========================================================

async function getResourceHistory(resourceId) {
  const pool = await getConnection();

  const result = await pool.request()
    .input("resourceId", resourceId)
    .query(`
      SELECT
        e.id,
        e.fkImpianto AS resourceId,
        e.fkTemplate AS templateId,
        t.descrizione AS templateName,
        e.dataCompilazione AS compiledAt,
        e.utenteCompilazione AS compiledBy
      FROM dbo.t_aziendeImpiantiEventi e
      LEFT JOIN dbo.t_aziendeDataTemplates t
             ON e.fkTemplate = t.id
      WHERE e.fkImpianto = @resourceId
        AND e.dataCancellazione IS NULL
      ORDER BY e.dataCompilazione DESC;
    `);

  return result.recordset;
}

// ==========================================================
// Restituisce il dettaglio di un singolo report
// ==========================================================

async function getReportById(resourceId, reportId) {
  const pool = await getConnection();

  const eventResult = await pool.request()
    .input("resourceId", resourceId)
    .input("reportId", reportId)
    .query(`
      SELECT
        e.id,
        e.fkImpianto,
        e.fkTemplate,
        e.dataCompilazione,
        e.utenteCompilazione
      FROM dbo.t_aziendeImpiantiEventi e
      WHERE e.id = @reportId
        AND e.fkImpianto = @resourceId
        AND e.dataCancellazione IS NULL;
    `);

  const event = eventResult.recordset[0];

  if (!event) {
    return null;
  }

  const templateResult = await pool.request()
    .input("templateId", event.fkTemplate)
    .query(`
      SELECT
        id,
        fkAzienda,
        fkTemplateType,
        descrizione
      FROM dbo.t_aziendeDataTemplates
      WHERE id = @templateId
        AND dataCancellazione IS NULL;
    `);

  const template = templateResult.recordset[0] || null;

  const templateFieldsResult = await pool.request()
    .input("templateId", event.fkTemplate)
    .query(`
      SELECT
        id,
        fkTemplate,
        fkParent,
        isContainer,
        fieldName,
        fkFieldType,
        required,
        ordinatore
      FROM dbo.t_aziendeDataTemplateFields
      WHERE fkTemplate = @templateId
        AND dataCancellazione IS NULL
      ORDER BY ordinatore, id;
    `);

  const reportValuesResult = await pool.request()
    .input("reportId", reportId)
    .query(`
      SELECT
        id,
        fkEvento,
        fkField,
        value,
        row
      FROM dbo.t_aziendeImpiantiEventiData
      WHERE fkEvento = @reportId
      ORDER BY row, fkField;
    `);

  const photosResult = await pool.request()
    .input("reportId", reportId)
    .query(`
      SELECT
        id,
        fkImpianto,
        fkEvento,
        type,
        base64Data,
        size,
        note
      FROM dbo.t_aziendeImpiantiMedia
      WHERE fkEvento = @reportId
        AND dataCancellazione IS NULL
      ORDER BY id;
    `);

  return ReportBuilder.buildReport(
    event,
    template,
    templateFieldsResult.recordset,
    reportValuesResult.recordset,
    photosResult.recordset
  );
}

module.exports = {
  getGeoResources,
  getGeoResourceById,
  getResourceHistory,
  getReportById
};