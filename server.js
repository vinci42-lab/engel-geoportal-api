const express = require("express");
const cors = require("cors");

const aziendeRoutes = require("./routes/aziendeRoutes");
const resourcesRoutes = require("./routes/resourcesRoutes");
const templateConfigRoutes = require("./routes/templateConfigRoutes");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("ENGEL GeoPortal API attiva");
});

app.use("/api/aziende", aziendeRoutes);
app.use("/api/resources", resourcesRoutes);
app.use("/api/template-config", templateConfigRoutes);

app.listen(PORT, () => {
  console.log(`ENGEL GeoPortal API avviata su http://localhost:${PORT}`);
});