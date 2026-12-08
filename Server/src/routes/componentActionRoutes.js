const express = require("express");
const compController = require("../controller/compContoller");
const priceUpdateCooldownMiddleware = require("../middleware/priceUpdateCooldownMiddleware");
const stockCheckMiddleware = require("../middleware/stockCheckMiddleware");
const checkCreatePageMiddleware = require("../middleware/checkCreatePageMiddleware");
const router = express.Router({ mergeParams: true });
router.patch(
  "/priceupdate",
  priceUpdateCooldownMiddleware.priceUpdateCooldown,
  compController.updatePrice,
);
router.patch(
  "/stock",
  stockCheckMiddleware.stockCheck,
  compController.updateStock,
);
router.patch(
  "/createpage",
  checkCreatePageMiddleware.checkCreatePage,
  compController.createPage,
);
router.patch("/review", compController.reviewProduct);
router.delete("/delete", compController.deleteProduct);
module.exports = router;
