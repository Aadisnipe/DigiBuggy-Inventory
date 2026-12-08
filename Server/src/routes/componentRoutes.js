const express = require("express");
const compController = require("../controller/compContoller");
const priceUpdateCooldownMiddleware = require("../middleware/priceUpdateCooldownMiddleware");
const componentActionRoutes = require("../routes/componentActionRoutes");
//Routers
const router = express.Router();

router.use("/:id", componentActionRoutes);

module.exports = router;
