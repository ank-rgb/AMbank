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
const accountmodel = mongoose.model("account", accountSchema); 

module.exports = accountmodel;

