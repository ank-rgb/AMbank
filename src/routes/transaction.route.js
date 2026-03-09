// const {Router} = require('express');
// const {authMiddleware, authSystemUsermiddleware} = require("../middlewares/auth.middleware");
// const { createTransactionController, createInitialfundTransactionController } = require("../controllers/transaction.controllers");
// console.log("authMiddleware:", authMiddleware);
// console.log("authSystemUsermiddleware:", authSystemUsermiddleware);
// console.log("createTransactionController:", createTransactionController);
// console.log("createInitialfundTransactionController:", createInitialfundTransactionController);


// const transactionRoutes = Router();


// /**
//  *  POST /api/transaction/
//  *  Create a new transaction
//  */
// transactionRoutes.post("/",authMiddleware ,createTransactionController); // this route is protected by auth middleware, it means that only authenticated users can access this route, it checks for the token in cookie or header and verifies it and attaches the user to req.user for further use in controllers, if token is valid then we can access the user information in req.user and perform the necessary operations related to transaction like creating transaction, getting transaction details etc.

// /**
//  * POST /api/transaction/system/intial-funds
//  * create initial funds transaction from system user
//  */

// transactionRoutes.post("/system/initial-funds",authSystemUsermiddleware, createInitialfundTransactionController); // this route is used to create initial funds transaction from system user, it is not protected by auth middleware because it is used for internal use only and it is not accessible to regular users, it can be called from a script or a cron job to create initial funds transaction from system user to all the accounts in the system, it is used to initialize the accounts with some initial funds when the system is first set up or when new accounts are created, it can also be used to add funds to existing accounts if needed, it is important to note that this route should be used with caution and should not be exposed to regular users as it can be misused to create unauthorized transactions if not properly secured and monitored.
// module.exports = transactionRoutes;

const { Router } = require('express');
const { authMiddleware, authSystemUsermiddleware } = require("../middlewares/auth.middleware");
const {
    createTransactionController,
    createInitialfundTransactionController,
    getMyTransactionsController   // ✅ NEW
} = require("../controllers/transaction.controllers");
console.log("getMyTransactionsController:", getMyTransactionsController);

const transactionRoutes = Router();

// POST /api/transactions/ — create new transaction
transactionRoutes.post("/", authMiddleware, createTransactionController);

// GET /api/transactions/me — get all transactions for logged-in user ✅ NEW (used by frontend)
transactionRoutes.get("/me", authMiddleware, getMyTransactionsController);

// POST /api/transactions/system/initial-funds — system user only
transactionRoutes.post("/system/initial-funds", authSystemUsermiddleware, createInitialfundTransactionController);

module.exports = transactionRoutes;
