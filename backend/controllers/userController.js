import { User } from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { verifyEmail } from "../emailVerify/verifyEmail.js";
import { Session } from "../models/sessionModel.js";
import { sendOtpMail } from "../emailVerify/sendOtpMail.js";

export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }
    const user = await User.findOne({ email });
    if (user) {
      res.start(400).json({
        success: false,
        message: "user already exists",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
    });
    const token = jwt.sign({ id: newUser._id }, process.env.SECRET_KEY, {
      expiresIn: "10m",
    });
    verifyEmail(token, email); // send email here
    newUser.token = token;
    await newUser.save();
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: newUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verify = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(400).json({
        success: false,
        message: "Authorization token is missing or invalid",
      });
    }
    const token = authHeader.split(" ")[1]; //[Bearer. ghrfthrhtjtyj]
    let decode;
    try {
      decode = jwt.verify(token, process.env.SECRET_KEY);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return res.status(400).json({
          success: false,
          message: "The registration token has expired",
        });
      }
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    const user = await User.findById(decode.id);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }
    user.token = null;
    user.isVerified = true;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const reVerify = async (req, res) =>{
  try{
    const{email}= req.body
    const user = await User.findOne({email})
    if(!user){
      return res.status(400).json({
        success: false,
        message: "User not found"
      })
    }
    const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, {
      expiresIn: "10m",
    });
    verifyEmail(token, email); // send email here
    user.token = token 
    await user.save()
    return res.status(200).json({
      success: true,
      message: "Verification mail send again successfully",
      token: user.token
    })

  }catch(error){
    return res.status(500).json({
      success: false,
      message: error.message
    })

  }
}

export const login = async (req, res) => {
  try{
    const {email, password} =req.body;
    if(!email || !password){
      return res.status(400).json({
        success: false,
        message:"All fields are required"
      })
    }
    const existingUser = await User.findOne({email})
    if(!existingUser){
      return res.status(400).json({
        success: false,
        message:"User not exists"
      })
    }
    const isPasswordvalid = await bcrypt.compare(password, existingUser.password)
    if(!isPasswordvalid){
      return res.status(500).json({
        success: false,
        message: "Invalid credentials"
      })
    }
    if(existingUser.isVerified === false){
      return res.status(400).json({
        success: false,
        message : "Verify your account then login"
      })
    }
    // generate token
    const accessToken = jwt.sign({id:existingUser._id}, process.env.SECRET_KEY, {expiresIn:'10d'})
    const refreshToken = jwt.sign({id:existingUser._id}, process.env.SECRET_KEY, {expiresIn:'30d'})

    existingUser.isLoggedIn = true
    await existingUser.save()
    
    //deleting previous session

    const existingSession = Session.findOne({userId:existingUser._id})
    if(existingSession){
      await Session.deleteOne({userId:existingUser._id})
    }
    
    //creste new session
    await Session.create({userId: existingUser._id})
    return res.status(200).json({
      success: true,
      message:`Welcome Back ${existingUser.firstName}`,
      user: existingUser,
      accessToken,
      refreshToken
    })

  }catch(error){
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

export const logout = async (req, res) => {
  try{
    const userId = req.id
    await Session.deleteMany({userId:userId})
    await User.findByIdAndUpdate(userId, {isLoggedIn : false})
    return res.status(200).json({
      success:true,
      message:"User logged out successfully"
    })

  }catch(error){
    return res.status(500).json({
      success: false,
      message: error.message
    }) 
  }
  
}

export const forgotPassword = async (req, res) => {
  try{
    const {email} = req.body;
    const user = await User.findOne({email})
    if(!user){
      return res.status(400).json({
        success: false,
        message: "user not found"
      })
    }
    const otp = Math.floor(100000 + Math.random()*900000).toString()
    const otpExpiry = new Date(Date.now()+10*60*1000) // 10 min
    user.otp = otp
    user.otpExpiry = otpExpiry
    await user.save()


    await sendOtpMail(otp, email)

    return res.status(200).json({
      success: true,
      message: "Otp send to email successfully"
    })

  }catch(error){
    return res.status(500).json({
      success: false,
      message: error.message
    })

  }
}