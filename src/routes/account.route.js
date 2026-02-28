const express = require('express');

const {authMiddleware} = require("../middleware/auth.middleware");
const { createAccountController } = require("../controllers/account.controllers");


const router = express.Router();// creates a new router object that we can use to define our routes, it is a mini express application that we can use to handle routes and middleware for a specific part of our application, in this case we are using it to handle routes for account related 


//POST api/account/ ,, protected route through authmiddleware
router.post("/", authMiddleware, createAccountController); // this route is protected by auth middleware, it means that only authenticated users can access this route, it checks for the token in cookie or header and verifies it and attaches the user to req.user for further use in controllers, if token is valid then we can access the user information in req.user and perform the necessary operations related to account like creating account, getting account details etc.


module.exports = router; 