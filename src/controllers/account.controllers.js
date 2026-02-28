const accountModel = require("../models/account.model");

async function createAccountController(req, res){

    const user = req.user; // get user from auth middleware, it is attached to req.user in auth middleware after verifying token, it contains the user information like id, email, name etc.

    const account = await accountModel.create({
        user: user._id, // associate account with user id from token
        balance: 0 // initial balance of account is 0
    })
    return res.status(201).json({
        success: true,
        message: "Account created successfully",
        account: account
    })
}

module.exports = {
    createAccountController
};