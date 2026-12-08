const express = require("express");
const authController = require("../controller/authController");
//Routers
const router = express.Router();

router.post("/signup", authController.signUp);
router.post("/login", authController.login);
router.get("/logout", authController.logOut);

router.post("/forgotpassword", authController.forgetPassword);
router.patch("/resetpassword/:token", authController.resetPassword);

// logged in users only
router.get("/me", authController.protect, authController.getMe);
router.patch(
  "/updatepassword",
  authController.protect,
  authController.updatePassword,
);

module.exports = router;
