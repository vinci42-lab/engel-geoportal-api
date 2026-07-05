const sql = require("mssql/msnodesqlv8");

const config = {
  connectionString:
    "Driver={ODBC Driver 17 for SQL Server};Server=localhost\\SQLEXPRESS;Database=ENGEL_DEV;Trusted_Connection=Yes;TrustServerCertificate=Yes;"
};

async function getConnection() {
  return await sql.connect(config);
}

module.exports = {
  sql,
  getConnection
};