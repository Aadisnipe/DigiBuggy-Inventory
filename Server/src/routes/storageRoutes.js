const express = require("express");
const storageController = require("../controller/storageController");
const formValidatorMiddleware = require("../middleware/formValidatorMiddleware");
const linkAcceptorMiddleware = require("../middleware/linkAcceptorMiddleware");

//Routers
const router = express.Router();

router
  .route("/")
  .get(storageController.getAllStorage)
  .post(
    formValidatorMiddleware.compValidate,
    linkAcceptorMiddleware.linkAcceptor,
    storageController.addStorage,
  );

// router.patch("/:id/stock", compController.updateStock);

router
  .route("/:id")
  .get(storageController.getStorage)
  .patch(
    formValidatorMiddleware.compValidate,
    linkAcceptorMiddleware.linkAcceptor,
    storageController.updateStorage,
  );

module.exports = router;
