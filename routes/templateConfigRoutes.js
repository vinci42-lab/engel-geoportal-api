const express = require("express");
const router = express.Router();

const templateConfigController = require("../controllers/templateConfigController");

router.get("/", templateConfigController.getTemplateConfig);

module.exports = router;