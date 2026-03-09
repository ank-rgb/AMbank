// const userModel = require("../models/user.model");
// const jwt = require("jsonwebtoken");




// // auth middleware to protect routes that require authentication, it checks for the token in cookie or header and verifies it and attaches the user to req.user for further use in controllers
// async function authMiddleware(req, res, next){


   
//     const token = req.cookies.token || req.headers.authorization?.split(" ")[1]; // get token from cookie or header
//     if(!token){
//         return res.status(401).json({
//             success:false,
//             message:"Unauthorized access, token missing",
//             status: "failed"
//         })
//     }
//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);// verify token and get user id from token i.e the data we used to generate token in auth controller, if token is valid then we get the user id from token and find the user in database and attach it to req.user for further use in controllers
//         const user = await userModel.findById(decoded.id).select("-password"); // find user by id from token and exclude password
//         req.user = user;
//         return next();
//     } catch (error) {
//         return res.status(401).json({
//             success:false,
//             message:"Unauthorized access, invalid token",
//             status: "failed"
//         })
//     }
// }
//  async function authSystemUsermiddleware(req, res, next){
//     const token = req.cookies.token || req.headers.authorization?.split(" ")[1]; // get token from cookie or header
//     if(!token){
//         return res.status(401).json({
//             success:false,
//             message:"Unauthorized access, token missing",
//             status: "failed"
//         })
//     }
//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         const user = await userModel.findById(decoded.id).select("+systemUser"); // find user by id from token and include systemUser field to check if the user is a system user or not
//         console.log("user:", user); // ← check if systemUser is true
//         console.log("systemUser field:", user.systemUser); // ← check value
//         if(!user.systemUser){ // check if the user is a system user or not, if not then return unauthorized access error, this middleware is used to protect routes that require system user access, it ensures that only system users can access those routes and perform certain actions that are restricted for regular users, it is used for routes that are meant for internal use only and should not be accessible to regular users, it adds an extra layer of security to prevent unauthorized access and misuse of those routes by regular users
//             return res.status(401).json({
//                 success:false,
//                 message:"Unauthorized access, system user access required",
//                 status: "failed"
//             })
//         }
//         req.user = user;
//         return next();
//     } catch (error) {
//         return res.status(401).json({
//             success:false,
//             message:"Unauthorized access, invalid token",
//             status: "failed"
//         })
//     }
// }



// module.exports = {authMiddleware, authSystemUsermiddleware};

const userModel = require("../models/user.model");
const TokenBlacklistModel = require("../models/Tokenblacklist.model");
const jwt = require("jsonwebtoken");

async function authMiddleware(req, res, next) {

    const token =
        req.cookies.token ||
        req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized access, token missing",
            status: "failed"
        });
    }

    try {
        // 🔥 1. Check if token is blacklisted
        const isBlacklisted = await TokenBlacklistModel.findOne({ token });

        if (isBlacklisted) {
            return res.status(401).json({
                success: false,
                message: "Token is blacklisted. Please login again.",
                status: "failed"
            });
        }

        // 🔥 2. Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await userModel
            .findById(decoded.id)
            .select("+systemUser -password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found",
                status: "failed"
            });
        }

        req.user = user;
        req.token = token;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized access, invalid or expired token",
            status: "failed"
        });
    }
}

// 🔥 System User Middleware (uses authMiddleware logic internally)
async function authSystemUsermiddleware(req, res, next) {

    authMiddleware(req, res, async function () {

        if (!req.user.systemUser) {
            return res.status(403).json({
                success: false,
                message: "System user access required",
                status: "failed"
            });
        }

        next();
    });
}

module.exports = {
    authMiddleware,
    authSystemUsermiddleware
};