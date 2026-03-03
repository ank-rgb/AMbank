
// //controller used to write the business logic
// /**
//  * The 10 steps transfer money process is as follows:
//  * 1. validate the request body to ensure that all required fields are present and valid.
//  * 2. validate the idempotency key to ensure that it is unique and has not been used before to prevent duplicate transactions.
//  * 3. check account status
//  * 4. derive senders balance from ledger
//  * 5. create a new transaction(pending status)
//  * 6. create debit ledger entry for sender's account with transaction reference
//  * 7. create credit ledger entry for receiver's account with transaction reference
//  * 8. update transaction status to completed
//  * 9. commit mongodb session to save transaction and ledger entries atomically
//  * 10. send email notifications to both sender and receiver about the transaction status
//  */
// const mongoose = require("mongoose");
// const transactionModel = require("../models/transaction.model");
// const ledgerModel = require("../models/ledger.model");
// const accountModel = require("../models/account.model");
// const { sendTransactionEmail, sendtransactionfailedEmail } = require("../services/email.service");
// console.log("ledgerModel type:", typeof ledgerModel);
// console.log("ledgerModel:", ledgerModel);

// async function createTransactionController(req, res) {
//     // get transaction details from request body
//     const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

//     // STEP 1: validate request body - ensure all required fields are present
//     if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
//         return res.status(400).json({
//             success: false,
//             message: "All fields are required",
//             status: "failed"
//         });
//     }

//     // find both accounts in the database
//     const fromUserAccount = await accountModel.findOne({ _id: fromAccount }).populate("user");
//     const toUserAccount = await accountModel.findOne({ _id: toAccount }).populate("user");

//     if (!fromUserAccount || !toUserAccount) {
//         return res.status(400).json({
//             success: false,
//             message: "Invalid fromAccount or toAccount",
//             status: "failed"
//         });
//     }

//     // STEP 2: validate idempotency key - check if transaction already exists to prevent duplicates
//     const isTransactionalreadyexist = await transactionModel.findOne({ idempotencyKey: idempotencyKey });
//     if (isTransactionalreadyexist) {
//         if (isTransactionalreadyexist.status === "completed") {
//             return res.status(200).json({
//                 success: true,
//                 message: "Transaction already processed",
//                 transaction: isTransactionalreadyexist
//             });
//         }
//         if (isTransactionalreadyexist.status === "pending") {
//             return res.status(200).json({
//                 success: true,
//                 message: "Transaction is being processed"
//             });
//         }
//         if (isTransactionalreadyexist.status === "failed") {
//             return res.status(500).json({
//                 success: false,
//                 message: "Transaction failed in previous attempt, please try again with a new idempotency key"
//             });
//         }
//         if (isTransactionalreadyexist.status === "reversed") {
//             return res.status(500).json({
//                 success: false,
//                 message: "Transaction was reversed in previous attempt, please try again with a new idempotency key"
//             });
//         }
//     }

//     // STEP 3: check account status - both accounts must be active to process the transaction
//     if (fromUserAccount.status !== "active" || toUserAccount.status !== "active") {
//         return res.status(400).json({
//             success: false,
//             message: "Both accounts must be active to process the transaction",
//             status: "failed"
//         });
//     }

//     // STEP 4: derive senders balance from ledger and check if sufficient funds are available
//     const balance = await fromUserAccount.getBalance();
//     if (balance < amount) {
//         return res.status(400).json({
//             success: false,
//             message: `Insufficient balance in sender's account, available balance is ${balance} , transaction amount is ${amount}`,
//             status: "failed"
//         });
//     }

//     // start a new mongodb session to ensure atomicity of the transaction and ledger entries
//     // if any step fails, the transaction will be aborted and all changes will be rolled back
//     const session = await transactionModel.startSession();
//     session.startTransaction();

//     try {
//         // STEP 5: create a new transaction with pending status
//         const newTransaction = await transactionModel.create([{
//             fromAccount: fromAccount,
//             toAccount: toAccount,
//             amount: amount,
//             idempotencyKey: idempotencyKey,
//             status: "pending"
//         }], { session: session });

//         // STEP 6: create debit ledger entry for sender's account with transaction reference
//         const debitEntry = await ledgerModel.create([{
//             account: fromAccount,
//             type: "debit",
//             amount: amount,
//             transaction: newTransaction[0]._id
//         }], { session: session });

//         // STEP 7: create credit ledger entry for receiver's account with transaction reference
//         const creditEntry = await ledgerModel.create([{
//             account: toAccount,
//             type: "credit",
//             amount: amount,
//             transaction: newTransaction[0]._id
//         }], { session: session });

//         // STEP 8: update transaction status to completed
//         newTransaction[0].status = "completed"; // FIX: was `transaction.status` (undefined variable)
//         await newTransaction[0].save({ session: session });

    
//     // STEP 9: commit mongodb session to save transaction and ledger entries atomically
//         await session.commitTransaction();
//         session.endSession();

//         // STEP 10: send email notifications - outside try/catch so email failure doesn't affect transaction
//         try{
//             await sendtransactionfailedEmail(
//             fromUserAccount.user.email,
//             fromUserAccount.user.name,
//             amount,
//             fromAccount,
//             toAccount
//         );
//         } catch (emailError) {
//            console.error("Failure email notification failed:", emailError.message);
//         }

//         return res.status(201).json({
//             success: true,
//             message: "Transaction created successfully",
//             transaction: newTransaction[0]
//         });

//     } catch (error) {
//         // abort mongodb session only if transaction is still open
//         if (session.inTransaction()) {
//             await session.abortTransaction();
//         }
//         session.endSession();

//         // send failure email - wrapped so it doesn't cause further errors
//         try {
//             await sendtransactionfailedEmail(fromUserAccount.user, toUserAccount.user, { amount, idempotencyKey });
//         } catch (emailError) {
//             console.error("Failure email notification failed:", emailError.message);
//         }

//         return res.status(500).json({
//             success: false,
//             message: "Transaction failed",
//             error: error.message
//         });
//     }
// }

// async function createInitialfundTransactionController(req, res) {
//     // get transaction details from request body
//     const { toAccount, amount, idempotencyKey } = req.body;

//     // STEP 1: validate request body - ensure all required fields are present
//     if (!toAccount || !amount || !idempotencyKey) {
//         return res.status(400).json({
//             success: false,
//             message: "Missing required fields: toAccount, amount, idempotencyKey"
//         });
//     }

//     // find the receiver account in the database
//     const toUserAccount = await accountModel.findOne({ _id: toAccount }).populate("user");
//     if (!toUserAccount) {
//         return res.status(400).json({
//             success: false,
//             message: "Invalid toAccount"
//         });
//     }

//     // find the system account for the authenticated system user (fromAccount)
//     const fromAccount = await accountModel.findOne({
//         user: req.user._id
//     }).populate("user");
//     if (!fromAccount) {
//         return res.status(400).json({
//             success: false,
//             message: "System account for the user not found"
//         });
//     }

//     // start a new mongodb session to ensure atomicity of the transaction and ledger entries
//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//         // STEP 5: create a new transaction with pending status
//         const newTransaction = await transactionModel.create( [ {
//             fromAccount: fromAccount._id,
//             amount: amount,
//             toAccount: toAccount,
//             idempotencyKey: idempotencyKey,
//             status: "pending"
//         }], { session: session });

//         // STEP 6: create debit ledger entry for system account with transaction reference
//         const debitEntry = await ledgerModel.create([{
//             account: fromAccount._id,
//             type: "debit",
//             amount: amount,
//             transaction: newTransaction[0]._id
//         }], { session: session });

//         // STEP 7: create credit ledger entry for receiver's account with transaction reference
//         const creditEntry = await ledgerModel.create([{
//             account: toAccount,
//             type: "credit",
//             amount: amount,
//             transaction: newTransaction[0]._id
//         }], { session: session });

//         // STEP 8: update transaction status to completed
//         newTransaction[0].status = "completed"; // FIX: was `transaction.status` (undefined variable)
//         await newTransaction[0].save({ session: session });

//         // STEP 9: commit mongodb session to save transaction and ledger entries atomically
//         await session.commitTransaction();
//         session.endSession();

//         return res.status(201).json({
//             success: true,
//             message: "Initial fund transaction created successfully",
//             transaction: newTransaction[0]
//         });

//     } catch (error) {
//         // abort mongodb session if any error occurs during transaction processing
//         await session.abortTransaction();
//         session.endSession();

//         return res.status(500).json({
//             success: false,
//             message: "Initial fund transaction failed",
//             error: error.message
//         });
//     }
// }

// // FIX: removed duplicate module.exports that was overwriting the first one
// module.exports = {
//     createTransactionController,
//     createInitialfundTransactionController
// };


//controller used to write the business logic
/**
 * The 10 steps transfer money process is as follows:
 * 1. validate the request body to ensure that all required fields are present and valid.
 * 2. validate the idempotency key to ensure that it is unique and has not been used before to prevent duplicate transactions.
 * 3. check account status
 * 4. derive senders balance from ledger
 * 5. create a new transaction(pending status)
 * 6. create debit ledger entry for sender's account with transaction reference
 * 7. create credit ledger entry for receiver's account with transaction reference
 * 8. update transaction status to completed
 * 9. commit mongodb session to save transaction and ledger entries atomically
 * 10. send email notifications to both sender and receiver about the transaction status
 */
const mongoose = require("mongoose");
const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const accountModel = require("../models/account.model");
const { sendTransactionEmail, sendtransactionfailedEmail } = require("../services/email.service");

async function createTransactionController(req, res) {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    // STEP 1: validate request body
    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            success: false,
            message: "All fields are required",
            status: "failed"
        });
    }

    // find both accounts in the database
    const fromUserAccount = await accountModel.findOne({ _id: fromAccount }).populate("user");
    const toUserAccount = await accountModel.findOne({ _id: toAccount }).populate("user");

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            success: false,
            message: "Invalid fromAccount or toAccount",
            status: "failed"
        });
    }

    // STEP 2: validate idempotency key
    const isTransactionalreadyexist = await transactionModel.findOne({ idempotencyKey: idempotencyKey });
    if (isTransactionalreadyexist) {
        if (isTransactionalreadyexist.status === "completed") {
            return res.status(200).json({
                success: true,
                message: "Transaction already processed",
                transaction: isTransactionalreadyexist
            });
        }
        if (isTransactionalreadyexist.status === "pending") {
            return res.status(200).json({
                success: true,
                message: "Transaction is being processed"
            });
        }
        if (isTransactionalreadyexist.status === "failed") {
            return res.status(500).json({
                success: false,
                message: "Transaction failed in previous attempt, please try again with a new idempotency key"
            });
        }
        if (isTransactionalreadyexist.status === "reversed") {
            return res.status(500).json({
                success: false,
                message: "Transaction was reversed in previous attempt, please try again with a new idempotency key"
            });
        }
    }

    // STEP 3: check account status
    if (fromUserAccount.status !== "active" || toUserAccount.status !== "active") {
        return res.status(400).json({
            success: false,
            message: "Both accounts must be active to process the transaction",
            status: "failed"
        });
    }

    // STEP 4: derive senders balance from ledger
    const balance = await fromUserAccount.getBalance();
    if (balance < amount) {
        return res.status(400).json({
            success: false,
            message: `Insufficient balance in sender's account, available balance is ${balance} , transaction amount is ${amount}`,
            status: "failed"
        });
    }

    const session = await transactionModel.startSession();
    session.startTransaction();

    try {
        // STEP 5: create a new transaction with pending status
        const newTransaction = await transactionModel.create([{
            fromAccount: fromAccount,
            toAccount: toAccount,
            amount: amount,
            idempotencyKey: idempotencyKey,
            status: "pending"
        }], { session: session });

        // STEP 6: create debit ledger entry
        const debitEntry = await ledgerModel.create([{
            account: fromAccount,
            type: "debit",
            amount: amount,
            transaction: newTransaction[0]._id
        }], { session: session });

        await new Promise(resolve => setTimeout(resolve, 10000));

        // STEP 7: create credit ledger entry
        const creditEntry = await ledgerModel.create([{
            account: toAccount,
            type: "credit",
            amount: amount,
            transaction: newTransaction[0]._id
        }], { session: session });

        // STEP 8: update transaction status to completed



    await transactionModel.findByIdAndUpdate(
         newTransaction[0]._id,
       { status: "completed" },
       { session }
    );
        // newTransaction[0].status = "completed";
        // await newTransaction[0].save({ session: session });

        // STEP 9: commit mongodb session
        await session.commitTransaction();
        session.endSession();

        // STEP 10: send success email - outside try/catch so email failure doesn't affect transaction
        try {
            await sendTransactionEmail(        // ✅ success email
                fromUserAccount.user.email,
                fromUserAccount.user.name,
                amount,
                fromAccount,
                toAccount,
                "completed"
            );
        } catch (emailError) {
            console.error("Email notification failed:", emailError.message);
        }

        return res.status(201).json({
            success: true,
            message: "Transaction created successfully",
            transaction: newTransaction[0]
        });

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        session.endSession();

        // send failure email
        try {
            await sendtransactionfailedEmail(  // ✅ failure email
                fromUserAccount.user.email,
                fromUserAccount.user.name,
                amount,
                fromAccount,
                toAccount
            );
        } catch (emailError) {
            console.error("Failure email notification failed:", emailError.message);
        }

        return res.status(500).json({
            success: false,
            message: "Transaction failed",
            error: error.message
        });
    }
}

async function createInitialfundTransactionController(req, res) {
    const { toAccount, amount, idempotencyKey } = req.body;

    // STEP 1: validate request body
    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            success: false,
            message: "Missing required fields: toAccount, amount, idempotencyKey"
        });
    }

    // find the receiver account
    const toUserAccount = await accountModel.findOne({ _id: toAccount }).populate("user");
    if (!toUserAccount) {
        return res.status(400).json({
            success: false,
            message: "Invalid toAccount"
        });
    }

    // find the system account
    const fromAccount = await accountModel.findOne({
        user: req.user._id
    }).populate("user");
    if (!fromAccount) {
        return res.status(400).json({
            success: false,
            message: "System account for the user not found"
        });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // STEP 5: create a new transaction with pending status
        const newTransaction = await transactionModel.create([{
            fromAccount: fromAccount._id,
            amount: amount,
            toAccount: toAccount,
            idempotencyKey: idempotencyKey,
            status: "pending"
        }], { session: session });

        // STEP 6: create debit ledger entry
        const debitEntry = await ledgerModel.create([{
            account: fromAccount._id,
            type: "debit",
            amount: amount,
            transaction: newTransaction[0]._id
        }], { session: session });

        // STEP 7: create credit ledger entry
        const creditEntry = await ledgerModel.create([{
            account: toAccount,
            type: "credit",
            amount: amount,
            transaction: newTransaction[0]._id
        }], { session: session });

        // STEP 8: update transaction status to completed
        newTransaction[0].status = "completed";
        await newTransaction[0].save({ session: session });

        // STEP 9: commit mongodb session
        await session.commitTransaction();
        session.endSession();

        return res.status(201).json({
            success: true,
            message: "Initial fund transaction created successfully",
            transaction: newTransaction[0]
        });

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        session.endSession();

        return res.status(500).json({
            success: false,
            message: "Initial fund transaction failed",
            error: error.message
        });
    }
}

module.exports = {
    createTransactionController,
    createInitialfundTransactionController
};