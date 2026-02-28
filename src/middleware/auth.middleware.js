const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");




// auth middleware to protect routes that require authentication, it checks for the token in cookie or header and verifies it and attaches the user to req.user for further use in controllers
async function authMiddleware(req, res, next){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]; // get token from cookie or header
    if(!token){
        return res.status(401).json({
            success:false,
            message:"Unauthorized access, token missing",
            status: "failed"
        })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);// verify token and get user id from token i.e the data we used to generate token in auth controller, if token is valid then we get the user id from token and find the user in database and attach it to req.user for further use in controllers
        const user = await userModel.findById(decoded.id).select("-password"); // find user by id from token and exclude password
        req.user = user;
        return next();
    } catch (error) {
        return res.status(401).json({
            success:false,
            message:"Unauthorized access, invalid token",
            status: "failed"
        })
    }
}

module.exports = {authMiddleware};