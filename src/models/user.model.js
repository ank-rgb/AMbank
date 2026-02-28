const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");



// Define the User schema and model properties
const userSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true,"Email is required"],
        unique:[true,"Email already exists"],
        trim:true,
        lowercase:true,
        match:[/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,"Please fill a valid email address"] //email regex validation
    },
    name:{
        type:String,
        required:[true,"Name is required"],
    },
    password:{
        type:String,   
        required:[true,"Password is required"],
        minlength:[6,"Password must be at least 6 characters long"],
        select:false
    },
     
}, { timestamps: true }); // ✅ moved to second argument
// Hash the password before saving the user to the database
userSchema.pre("save", async function(next){
    if(!this.isModified("password")){
        return ;
    }

    const hash = await bcrypt.hash(this.password, 10);
    this.password = hash;
   

})
// comapre the password entered by the user with the hashed password stored in the database
userSchema.methods.comparePassword = async function(password){
    console.log(password, this.password);
    return await bcrypt.compare(password, this.password);
}
// Create the User model using the schema
const userModel = mongoose.model("User", userSchema);

// Export the User model for use in other parts of the application
module.exports = userModel;



