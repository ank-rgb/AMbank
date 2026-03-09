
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
// 

const mongoose = require("mongoose");
const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const accountModel = require("../models/account.model");
const { sendTransactionEmail, sendtransactionfailedEmail } = require("../services/email.service");

// ✅ NEW: GET /api/transactions/me
// Returns all transactions where logged-in user is sender OR receiver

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

    const fromUserAccount = await accountModel.findOne({ _id: fromAccount }).populate("user");
    const toUserAccount = await accountModel.findOne({ _id: toAccount }).populate("user");

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            success: false,
            message: "Invalid fromAccount or toAccount",
            status: "failed"
        });
    }

    // STEP 2: Idempotency key check
    const existingTransaction = await transactionModel.findOne({ idempotencyKey });

    if (existingTransaction) {
        const isSamePayload =
            String(existingTransaction.fromAccount) === String(fromAccount) &&
            String(existingTransaction.toAccount) === String(toAccount) &&
            existingTransaction.amount === Number(amount);

        // CASE 1: Same key, DIFFERENT payload
        if (!isSamePayload) {
            console.warn(
                `[Idempotency CONFLICT] Key "${idempotencyKey}" reused with different details.\n` +
                `  Original -> from: ${existingTransaction.fromAccount} | to: ${existingTransaction.toAccount} | amount: ${existingTransaction.amount}\n` +
                `  Incoming -> from: ${fromAccount} | to: ${toAccount} | amount: ${amount}\n` +
                `  Action   -> BLOCKED. Use a different idempotency key.`
            );
            return res.status(409).json({
                success: false,
                status: "reversed",
                message: "This idempotency key was already used for a different transaction. Please use a different idempotency key.",
                existingTransaction
            });
        }

        // CASE 2: Same key + same payload + PENDING
        if (existingTransaction.status === "pending") {
            console.info(`[Idempotency] Key "${idempotencyKey}" still PENDING — client told to wait.`);
            return res.status(202).json({
                success: false,
                status: "reversed",
                message: "Your transaction is already being processed. Please wait for it to complete.",
                transaction: existingTransaction
            });
        }

        // CASE 3: Same key + same payload + COMPLETED
        if (existingTransaction.status === "completed") {
            console.info(`[Idempotency] Key "${idempotencyKey}" already COMPLETED — blocked.`);
            return res.status(200).json({
                success: true,
                status: "reversed",
                message: "Your transaction has already been processed and completed. For a new transaction, please use a different idempotency key.",
                transaction: existingTransaction
            });
        }

        // CASE 4: FAILED
        if (existingTransaction.status === "failed") {
            return res.status(500).json({
                success: false,
                status: "reversed",
                message: "This transaction failed previously. Please use a different idempotency key to retry.",
                failureReason: existingTransaction.failureReason
            });
        }

        // CASE 5: REVERSED
        if (existingTransaction.status === "reversed") {
            return res.status(409).json({
                success: false,
                status: "reversed",
                message: "This transaction was previously reversed. Please use a different idempotency key."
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

    // STEP 4: check balance
    const balance = await fromUserAccount.getBalance();
    if (balance < amount) {
        return res.status(400).json({
            success: false,
            message: `Insufficient balance in sender's account, available balance is ${balance}, transaction amount is ${amount}`,
            status: "failed"
        });
    }

    const session = await transactionModel.startSession();
    session.startTransaction();

    try {
        // STEP 5: create pending transaction
        const newTransaction = await transactionModel.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status: "pending"
        }], { session });

        // STEP 6: debit ledger entry
        await ledgerModel.create([{
            account: fromAccount,
            type: "debit",
            amount,
            transaction: newTransaction[0]._id
        }], { session });

        await new Promise(resolve => setTimeout(resolve, 10000));

        // STEP 7: credit ledger entry
        await ledgerModel.create([{
            account: toAccount,
            type: "credit",
            amount,
            transaction: newTransaction[0]._id
        }], { session });

        // STEP 8: mark completed
        await transactionModel.findByIdAndUpdate(
            newTransaction[0]._id,
            { status: "completed" },
            { session }
        );

        // STEP 9: commit
        await session.commitTransaction();
        session.endSession();

        // STEP 10: send success email
        try {
            await sendTransactionEmail(
                fromUserAccount.user.email,
                fromUserAccount.user.name,
                amount, fromAccount, toAccount, "completed"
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
        if (session.inTransaction()) await session.abortTransaction();
        session.endSession();

        try {
            await sendtransactionfailedEmail(
                fromUserAccount.user.email,
                fromUserAccount.user.name,
                amount, fromAccount, toAccount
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

    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            success: false,
            message: "Missing required fields: toAccount, amount, idempotencyKey"
        });
    }

    const toUserAccount = await accountModel.findOne({ _id: toAccount }).populate("user");
    if (!toUserAccount) {
        return res.status(400).json({ success: false, message: "Invalid toAccount" });
    }

    const fromAccount = await accountModel.findOne({ user: req.user._id }).populate("user");
    if (!fromAccount) {
        return res.status(400).json({ success: false, message: "System account not found" });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const newTransaction = await transactionModel.create([{
            fromAccount: fromAccount._id,
            toAccount,
            amount,
            idempotencyKey,
            status: "pending"
        }], { session });

        await ledgerModel.create([{
            account: fromAccount._id,
            type: "debit",
            amount,
            transaction: newTransaction[0]._id
        }], { session });

        await ledgerModel.create([{
            account: toAccount,
            type: "credit",
            amount,
            transaction: newTransaction[0]._id
        }], { session });

        newTransaction[0].status = "completed";
        await newTransaction[0].save({ session });

        await session.commitTransaction();
        session.endSession();

        return res.status(201).json({
            success: true,
            message: "Initial fund transaction created successfully",
            transaction: newTransaction[0]
        });

    } catch (error) {
        if (session.inTransaction()) await session.abortTransaction();
        session.endSession();
        return res.status(500).json({
            success: false,
            message: "Initial fund transaction failed",
            error: error.message
        });
    }
}

async function getMyTransactionsController(req, res) {
    try {
        const account = await accountModel.findOne({ user: req.user._id });
        if (!account) {
            return res.status(404).json({ success: false, message: "Account not found" });
        }

        const transactions = await transactionModel
            .find({
                $or: [
                    { fromAccount: account._id },
                    { toAccount: account._id }
                ]
            })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            transactions,
            accountId: account._id
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}

module.exports = {
    createTransactionController,
    createInitialfundTransactionController,
    getMyTransactionsController   // ✅ export new function
};
