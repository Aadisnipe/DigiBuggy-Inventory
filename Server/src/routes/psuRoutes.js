const express = require("express");
const psuController = require("../controller/psuController");
const formValidatorMiddleware = require("../middleware/formValidatorMiddleware");
const linkAcceptorMiddleware = require("../middleware/linkAcceptorMiddleware");

//Routers
const router = express.Router();

router
  .route("/")
  .get(psuController.getAllPSU)
  .post(
    formValidatorMiddleware.compValidate,
    linkAcceptorMiddleware.linkAcceptor,
    psuController.addPSU,
  );

// router.patch("/:id/stock", compController.updateStock);

router
  .route("/:id")
  .get(psuController.getPSU)
  .patch(
    formValidatorMiddleware.compValidate,
    linkAcceptorMiddleware.linkAcceptor,
    psuController.updatePSU,
  );

module.exports = router;
