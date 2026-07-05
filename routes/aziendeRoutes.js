const express = require("express");
const router = express.Router();

const aziendeController = require("../controllers/aziendeController");

router.get("/", aziendeController.getAziende);

module.exports = router;