const { getConnection } = require("../db");

async function getAllAziende() {
  const pool = await getConnection();

  const result = await pool.request().query(`
    SELECT 
      id,
      descrizione,
      inizio,
      fine,
      dataInserimento,
      utenteInserimento
    FROM dbo.t_aziende
    WHERE dataCancellazione IS NULL
    ORDER BY descrizione
  `);

  return result.recordset;
}

module.exports = {
  getAllAziende
};