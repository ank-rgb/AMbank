const express = require("express");
const router = express.Router();
const { UserRegisterController, UserLoginController , userlogoutController } = require("../controllers/auth.controllers");
const { authMiddleware } = require("../middlewares/auth.middleware")

router.post("/register", UserRegisterController);
router.post("/login" ,UserLoginController);
router.post("/logout",authMiddleware  ,userlogoutController);

module.exports = router;


