const { getConnection } = require("../db");

async function getTemplateConfig() {
  const pool = await getConnection();

  const result = await pool.request().query(`
    SELECT
      fkTemplate AS templateId,
      label,
      category,
      icon,
      color,
      CAST(visible AS bit) AS visible
    FROM dbo.geoportal_template_config
    WHERE visible = 1
    ORDER BY category, label;
  `);

  return result.recordset;
}

module.exports = {
  getTemplateConfig
};