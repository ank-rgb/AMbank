const mongoose = require("mongoose");

const tokenBlacklistSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "Token is required"],
        unique: true,
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 60 * 60 * 24
    }
}, { versionKey: false });

const tokenBlacklistModel  = mongoose.model("TokenBlacklist", tokenBlacklistSchema);
module.exports = tokenBlacklistModel;
console.log("exported:", tokenBlacklistModel);