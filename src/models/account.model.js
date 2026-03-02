const mongoose = require('mongoose');



const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "account must be associated with a user"],
        index: true // creates an index on the user field for faster queries using b+tree indexing in mongodb
    },
    status: {
        type: String,
        enum:{
            values: ['active', 'frozen', 'closed'],
            message: "status must be either active, frozen or closed"  
        },
        default: "active"
    },
    currency:{
        type: String,
        required: [true, "currency is required"],
        default: "INR",
    }
}, { 
    timestamps: true // automatically adds createdAt and updatedAt fields
});

accountSchema.index({ user: 1, status: 1 }); // creates an index on the user and status fields for faster queries using b+tree indexing in mongodb
// above index is compound index that we are using both index and status fields for faster queries, we can also create separate indexes on user and status fields if we want to query them separately

accountSchema.methods.getBalance = async function() {
     const ledgerModel = require("./ledger.model"); // ✅ lazy require here
    const balancedata = await ledgerModel.aggregate([// we used aggregate pipeline of mongodb custom query to calculate the balance of the account by summing the credit and debit entries in the ledger for this account, we used $cond operator to check if the type of the ledger entry is credit or debit and we used $sum operator to sum the amounts of the ledger entries for this account
        { $match: { account: this._id } }, // match ledger entries for this account
        { $group: // group by account and calculate balance by summing credits and debits
             { 
                _id: null, 
                totaldebit: { $sum: { $cond: [ { $eq: ["$type", "debit"] }, "$amount", 0 ] } }, // sum of debit entries
                totalcredit: { $sum: { $cond: [ { $eq: ["$type", "credit"] }, "$amount", 0 ] } }, // sum of credit entries
               
            } 
        },
        { // calculate balance by subtracting total debit from total credit
        $project: { 
            balance: { $subtract: ["$totalcredit", "$totaldebit"] }
         }
        } 
    ]);
    return balancedata.length > 0 ? balancedata[0].balance : 0; // return balance if there are ledger entries for this account, otherwise return 0
}



const accountmodel = mongoose.model("account", accountSchema); 

module.exports = accountmodel;

