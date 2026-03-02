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

async function getUserAccountController(req ,res){
    const accounts = await accountModel.find({user:req.user._id});

    res.status(200).json({
        accounts
    }

    ) 
}

async function getAccountBalanceController(req, res){
    const {AccountId} =req.params ;
    const account = await accountModel.findOne({
        _id: AccountId, // check all account ids for given user
        user:req.user._id // to check the req user is linked with that account 
    })

    if(!account){
        return res.status(404).json({
            message : "Account not found"
        })
    }
   
    const balance = await account.getBalance(); // method declared in account model
    res.status(200).json({
        AccountId:account._id,
        balance:balance
    })


}
module.exports = {
    createAccountController,
    getUserAccountController,
    getAccountBalanceController

};
console.log("Exported:", { createAccountController, getUserAccountController, getAccountBalanceController });