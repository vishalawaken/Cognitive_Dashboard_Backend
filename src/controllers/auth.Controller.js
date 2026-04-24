const User=require("../models/user.model");
const bcrypt=require("bcryptjs")
const jwt=require("jsonwebtoken")

const generateToken=(user)=>{
    return jwt.sign({id:user._id},process.env.JWT_SECRET,{
        expiresIn:"7d"
    })
}

// Register

exports.register=async(req,res)=>{
    try {
        const {name,email,password}=req.body;
        const existingUser=await User.findOne({email});
        if(existingUser){
            return res.status(400).json({msg:"Usrr Already Exists"})
        }
        const hashed=await bcrypt.hash(password,10);
        const user=await User.create({
            name,
            email,
            password:hashed
        })
        const token=generateToken(user);
        res.cookie("token",token,{
            httpOnly:true,
            secure:false
        })
        res.json(user);
    } catch (error) {
        res.status(500).json({msg:"Server Error"})
    }
}

// Login

exports.login=async(req,res)=>{
    try {
        const {email,password}=req.body;
        const user= await User.findOne({email});
        if(!user){
            return res.status(400).json({msg:"User not Found"})
        }

        const isMatch=await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.status(400).json({msg:"Invalid Credentials"})
        }
        const token=generateToken(user);
        res.cookie("token",token,{
            httpOnly:true,
            secure:false
        })
        res.json(user);
    } catch (error) {
        res.status(500).json({msg:"Server Error"})
    }
}

// Get Me (check if logged in + return user details)

exports.getMe=async(req,res)=>{
    // req.user is already set by authMiddleware (no password)
    res.json(req.user);
}

// Logout

exports.logout=async(req,res)=>{
    try {
        res.clearCookie("token",{
            httpOnly:true,
            secure:false
        });
        return res.json({ msg:"Logged out successfully" });
    } catch (error) {
        res.status(500).json({ msg:"Logout failed" });
    }
}