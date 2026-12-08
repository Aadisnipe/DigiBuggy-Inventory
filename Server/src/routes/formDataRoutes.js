const express = require("express");
const formDataController = require("../controller/formDataController");

const router = express.Router();

router.route("/:info").get(formDataController.getAllFormData);

module.exports = router;
