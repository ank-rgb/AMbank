// const userModel = require("../models/user.model");
// const jwt = require("jsonwebtoken");

// // User registration controller
// // POST /api/auth/register

// async function UserRegisterController(req, res){
//     const {email, name, password} = req.body;
//     const isexist = await userModel.findOne({email: email })
//     if(isexist){
//         return res.status(400).json({
//             success:false,
//             message:"Email already exists",
//             status: "failed"
//         })
//     }


//     const user = await userModel.create({
//         email, name, password
//     })

//     const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: "1d"}) // jwt token generation for authentication, expires in 1 day
//     res.cookie("token", token ) // stores token in cookie for authentication
//     res.status(201).json({
//         user: {
//             _id: user._id,
//             email: user.email,
//             name: user.name
//         },
//         token,
//         success:true,

// })

// }



// module.exports = {
//     UserRegisterController
// }
// // User registration controller , object export



const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/Tokenblacklist.model");
const {sendRegistrationEmail} = require("../services/email.service");

const UserRegisterController = async (req, res) => {
    try {
        const { email, name, password } = req.body;
        
        const isexist = await userModel.findOne({ email });
        if (isexist) {
            return res.status(400).json({
                success: false,
                message: "Email already exists",
                status: "failed"
            });
        }

        const user = await userModel.create({ email, name, password });
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
        
        res.cookie("token", token);
        res.status(201).json({
            user: { _id: user._id, email: user.email, name: user.name },
            token,
            success: true
            
        });
        console.log("Sending email to:", user.email); // ← add this
        await sendRegistrationEmail(user.email, user.name); // Send registration email after successful registration
        console.log("Email function completed"); // ← add this
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
    }
    
};

async function UserLoginController(req, res) {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email }).select("+password"); // select password field for comparison
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }
       const isValidPassword = await user.comparePassword(password);
       if (!isValidPassword) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password",
        });
       }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
        res.cookie("token", token);
        res.status(200).json({
            user: { _id: user._id, email: user.email, name: user.name },
            token,
            success: true
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

async function userlogoutController(req, res) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(400).json({
                success: false,
                message: "Authorization token missing",
                status: "failed"
            });
        }

        const token = authHeader.split(" ")[1];

        // Check if already blacklisted
        const alreadyBlacklisted = await tokenBlacklistModel.findOne({ token });

        if (alreadyBlacklisted) {
            return res.status(200).json({
                success: true,
                message: "Token already blacklisted",
                status: "success"
            });
        }

        // Verify token (optional but recommended)
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({
                success: false,
                message: "Invalid token",
                status: "failed"
            });
        }

        // Save token in blacklist (TTL auto deletes after 24h)
        await tokenBlacklistModel.create({
            token,
            user: decoded.id
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully",
            status: "success"
        });

    } catch (error) {
        console.error("Logout error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Logout failed",
            status: "failed"
        });
    }
}



module.exports = { UserRegisterController, UserLoginController, userlogoutController };

console.log("Exported:", { UserRegisterController, UserLoginController, userlogoutController } );
