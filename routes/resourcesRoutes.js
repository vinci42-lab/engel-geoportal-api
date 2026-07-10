const express = require("express");
const router = express.Router();

const resourcesController = require("../controllers/resourcesController");

// Lista di tutte le risorse
router.get("/", resourcesController.getResources);

// Storico dei report di una risorsa
router.get("/:id/history", resourcesController.getResourceHistory);

// Documento normalizzato del report
router.get("/:id/reports/:reportId/document", resourcesController.getReportDocument);

router.get("/:id/reports/:reportId/pdf", resourcesController.getReportPdf);

// Dettaglio di un singolo report della risorsa
router.get("/:id/reports/:reportId", resourcesController.getReportById);

// Dettaglio di una singola risorsa
router.get("/:id", resourcesController.getResourceById);

module.exports = router;