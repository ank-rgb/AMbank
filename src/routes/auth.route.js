const express = require("express");
const router = express.Router();
const { UserRegisterController, UserLoginController } = require("../controllers/auth.controllers");

router.post("/register", UserRegisterController);
router.post("/login", UserLoginController);

module.exports = router;
