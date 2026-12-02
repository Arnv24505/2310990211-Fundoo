import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    username:{
        type: String,
        required:[true, 'please provide a username'],
        unique: true,
        trim: true
    },
    email:{
        type: String,
        required:[true, 'please provide an email'],
        unique: true,
        lowercase: true,
        trim: true  
    },
    password:{
        type: String,
        required:[true, 'please provide a password'],
    },
    isVerified:{
        type:Boolean,
        default: false
    },
    isAdmin:{
        type: Boolean,
        default: false
    },
    forgotPasswordToken: String,
    forgotPasswordTokenExpiry: Date,
    verifyToken: String,
    verifyTokenExpiry: Date
},
{
    timestamps: true
})

const User = mongoose.models.user || mongoose.model("users", userSchema)

export default User