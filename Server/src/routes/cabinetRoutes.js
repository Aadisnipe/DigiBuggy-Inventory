const express = require("express");
const cabinetController = require("../controller/cabinetController");
const formValidatorMiddleware = require("../middleware/formValidatorMiddleware");
const linkAcceptorMiddleware = require("../middleware/linkAcceptorMiddleware");

//Routers
const router = express.Router();

router
  .route("/")
  .get(cabinetController.getAllCabinet)
  .post(
    formValidatorMiddleware.compValidate,
    linkAcceptorMiddleware.linkAcceptor,
    cabinetController.addCabinet,
  );

router
  .route("/:id")
  .get(cabinetController.getCabinet)
  .patch(
    formValidatorMiddleware.compValidate,
    linkAcceptorMiddleware.linkAcceptor,
    cabinetController.updateCabinet,
  );

module.exports = router;
