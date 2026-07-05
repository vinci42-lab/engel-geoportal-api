const aziendeService = require("../services/aziendeService");

async function getAziende(req, res) {
  try {
    const aziende = await aziendeService.getAllAziende();
    res.json(aziende);
  } catch (error) {
    console.error("Errore getAziende:", error);
    res.status(500).json({
      message: "Errore durante il recupero delle aziende",
      error: error.message
    });
  }
}

module.exports = {
  getAziende
};