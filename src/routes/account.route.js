// const express = require('express');

// const {authMiddleware} = require("../middlewares/auth.middleware");
// const { createAccountController, getUserAccountController, getAccountBalanceController } = require("../controllers/account.controllers");


// const router = express.Router();// creates a new router object that we can use to define our routes, it is a mini express application that we can use to handle routes and middleware for a specific part of our application, in this case we are using it to handle routes for account related 


// //POST api/account/ ,, protected route through authmiddleware
// router.post("/", authMiddleware, createAccountController); // this route is protected by auth middleware, it means that only authenticated users can access this route, it checks for the token in cookie or header and verifies it and attaches the user to req.user for further use in controllers, if token is valid then we can access the user information in req.user and perform the necessary operations related to account like creating account, getting account details etc.
// // GET api/account/ ,, to get all accounts of loggned in user
// router.get("/" , authMiddleware, getUserAccountController);

// // GET api/account/balance/:AccountId
// router.get("/balance/:AccountId" ,authMiddleware , getAccountBalanceController )


// module.exports = router; 


const express = require('express');
const { authMiddleware } = require("../middlewares/auth.middleware");
const {
    createAccountController,
    getUserAccountController,
    getMyAccountController,
    getAccountBalanceController
} = require("../controllers/account.controllers");

const router = express.Router();

// POST /api/account/ — create new account
router.post("/", authMiddleware, createAccountController);

// GET /api/account/me — get logged-in user's account with live balance ✅ NEW (used by frontend)
router.get("/me", authMiddleware, getMyAccountController);

// GET /api/account/ — get all accounts of logged-in user
router.get("/", authMiddleware, getUserAccountController);

// GET /api/account/balance/:AccountId — get balance for specific account
router.get("/balance/:AccountId", authMiddleware, getAccountBalanceController);

module.exports = router;