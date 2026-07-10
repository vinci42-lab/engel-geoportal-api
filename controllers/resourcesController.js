const resourcesService = require("../services/resourcesService");
const reportBuilder = require("../services/reportBuilder");
const pdfRenderer = require("../renderers/corporate");

async function getReportPdf(req, res) {
  try {
    const resourceId = req.params.id;
    const reportId = req.params.reportId;

    const document = await reportBuilder.build(resourceId, reportId);

    pdfRenderer.render(document, res);

  } catch (error) {
    console.error("Errore generazione PDF:", error);

    if (error.message === "RESOURCE_NOT_FOUND") {
      return res.status(404).json({ error: "Risorsa non trovata" });
    }

    if (error.message === "REPORT_NOT_FOUND") {
      return res.status(404).json({ error: "Report non trovato" });
    }

    res.status(500).json({
      error: "Errore durante la generazione del PDF"
    });
  }
}

async function getReportDocument(req, res) {
  try {
    const resourceId = req.params.id;
    const reportId = req.params.reportId;

    const document = await reportBuilder.build(resourceId, reportId);

    res.json(document);

  } catch (error) {
    console.error("Errore costruzione ReportDocument:", error);

    if (error.message === "RESOURCE_NOT_FOUND") {
      return res.status(404).json({ error: "Risorsa non trovata" });
    }

    if (error.message === "REPORT_NOT_FOUND") {
      return res.status(404).json({ error: "Report non trovato" });
    }

    res.status(500).json({
      error: "Errore durante la costruzione del ReportDocument"
    });
  }
}

async function getResources(req, res) {
  try {
    const resources = await resourcesService.getGeoResources();
    res.json(resources);
  } catch (error) {
    console.error("Errore getResources:", error);
    res.status(500).json({
      message: "Errore durante il recupero delle risorse geografiche",
      error: error.message
    });
  }
}

async function getResourceById(req, res) {
  try {
    const resource = await resourcesService.getGeoResourceById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        message: "Risorsa non trovata"
      });
    }

    res.json(resource);
  } catch (error) {
    console.error("Errore getResourceById:", error);
    res.status(500).json({
      message: "Errore durante il recupero della risorsa",
      error: error.message
    });
  }
}

async function getResourceHistory(req, res) {
  try {
    const history = await resourcesService.getResourceHistory(req.params.id);
    res.json(history);
  } catch (error) {
    console.error("Errore getResourceHistory:", error);
    res.status(500).json({
      message: "Errore durante il recupero dello storico della risorsa",
      error: error.message
    });
  }
}

async function getReportById(req, res) {
  try {
    const report = await resourcesService.getReportById(
      req.params.id,
      req.params.reportId
    );

    if (!report) {
      return res.status(404).json({
        message: "Report non trovato"
      });
    }

    res.json(report);
  } catch (error) {
    console.error("Errore getReportById:", error);
    res.status(500).json({
      message: "Errore durante il recupero del report",
      error: error.message
    });
  }
}

module.exports = {
  getResources,
  getResourceById,
  getResourceHistory,
  getReportById,
  getReportDocument,
  getReportPdf
};