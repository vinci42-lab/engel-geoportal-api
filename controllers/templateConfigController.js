const templateConfigService = require("../services/templateConfigService");

async function getTemplateConfig(req, res) {
  try {
    const config = await templateConfigService.getTemplateConfig();
    res.json(config);
  } catch (error) {
    console.error("Errore getTemplateConfig:", error);

    res.status(500).json({
      message: "Errore durante il recupero della configurazione GeoPortal",
      error: error.message
    });
  }
}

module.exports = {
  getTemplateConfig
};