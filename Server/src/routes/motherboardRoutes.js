const express = require("express");
const motherboardController = require("../controller/motherboardController");
const formValidatorMiddleware = require("../middleware/formValidatorMiddleware");
const linkAcceptorMiddleware = require("../middleware/linkAcceptorMiddleware");

//Routers
const router = express.Router();

router
  .route("/")
  .get(motherboardController.getAllMotherBoard)
  .post(
    formValidatorMiddleware.compValidate,
    linkAcceptorMiddleware.linkAcceptor,
    motherboardController.addMotherBoard,
  );

router
  .route("/:id")
  .get(motherboardController.getMotherBoard)
  .patch(
    formValidatorMiddleware.compValidate,
    linkAcceptorMiddleware.linkAcceptor,
    motherboardController.updateMotherBoard,
  );

module.exports = router;
