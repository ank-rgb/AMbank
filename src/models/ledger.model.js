const mongoose = require('mongoose');
// Define the Ledger schema and model properties
//ledger is a record of all the transactions that have occurred in the system, it is used to maintain the integrity of the ledger and to keep track of all the transactions that have occurred in the system, it is immutable and cannot be updated after it is created, it is associated with an account and a transaction, it has a type of either debit or credit and an amount which is the amount of the transaction that is being recorded in the ledger entry

const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required:[true, "ledger entry must be associated with an account"],
        index: true, // add index to account for faster queries when fetching ledger entries for a specific account
        immutable: true // make account field immutable to prevent changing the associated account of a ledger entry after it is created
    },
    amount: {
        type: Number,
        required:[true, "ledger entry must have an amount"],
        immutable:true
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required:[true, "ledger entry must be associated with a transaction"],
        index: true, // add index to transaction for faster queries when fetching ledger entries for a specific transaction
        immutable: true // make transaction field immutable to prevent changing the associated transaction of a ledger entry after it is created
 
    },
    type: {
        type: String,
        enum:{
            values: ['debit', 'credit'],
            message: "type must be either debit or credit"
        },
        required:[true, "ledger entry must have a type"],
        immutable: true
    }

})

function preventledgerEntryUpdate(){
    throw new Error("Ledger entries cannot be updated after they are created to maintain the integrity of the ledger and they are are immutable.");
}
// Add pre hooks to prevent updates and deletions of ledger entries after they are created to maintain the integrity of the ledger and to ensure that ledger entries are immutable
ledgerSchema.pre("findOneAndUpdate", preventledgerEntryUpdate);
ledgerSchema.pre("updateOne", preventledgerEntryUpdate);
ledgerSchema.pre("updateMany", preventledgerEntryUpdate);
ledgerSchema.pre("update", preventledgerEntryUpdate);
ledgerSchema.pre("deleteOne", preventledgerEntryUpdate);
ledgerSchema.pre("deleteMany", preventledgerEntryUpdate);
ledgerSchema.pre("findOneAndDelete", preventledgerEntryUpdate);
ledgerSchema.pre("findOneAndRemove", preventledgerEntryUpdate);
ledgerSchema.pre("remove", preventledgerEntryUpdate);
ledgerSchema.pre("findOneAndReplace", preventledgerEntryUpdate);





const LedgerModel = mongoose.model('Ledger', ledgerSchema);
module.exports = LedgerModel;
console.log("LedgerModel being exported:", LedgerModel);