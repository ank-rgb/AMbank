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
}

module.exports = { UserRegisterController, UserLoginController };
