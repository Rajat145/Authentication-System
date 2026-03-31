import userModel from "../models/auth.model.js"
import config from "../config/config.js"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import sessionModel from "../models/session.model.js"



 export async function register(req,res){
  const {username,email,password}=req.body
  const hashPassword= crypto.createHash("sha256").update(password).digest("hex")
  const isRegistered=await userModel.findOne({
  $or: [
    {username},{ email}
  ]
})
if(isRegistered){
   res.status(409).json({
    message : " Username or Email already exist"
  })
}
  const user=  await userModel.create({
    username,
    email,
    password: hashPassword
  })
   const refreshToken=jwt.sign({
    id : user._id
  },config.JWT_KEY,{
    expiresIn : "7d"
  })
  const refreshTokenHash=crypto.createHash("sha256").update(refreshToken).digest("hex")
  const session= await sessionModel.create({
    user : user._id,
    refreshTokenHash : refreshTokenHash,
    ip : req.ip,
    userAgent : req.headers["user-agent"]
  })
 
  const accessToken=jwt.sign({
    id : user._id,
    session : session._id
  },config.JWT_KEY,{
    expiresIn : "15m"
  })
  
 
  res.cookie("refreshToken",refreshToken,{
    httpOnly : true,
    secure : true,
    sameSite : "strict",
    maxAge : 7*24*60*60*1000
  })
  
  res.status(201).json({
    message : "User Registered Successfully",
    user : user,
    accessToken
  }
  
)

}
export async function login(req,res){
  const{email,password}=req.body
  
  const user=await userModel.findOne({ email})
  if(!user){
    res.status(404).json({
      msg : "invalid email or password"
    })
  }
  const hashPassword= crypto.createHash("sha256").update(password).digest("hex")
  const isPasswordValid=hashPassword===user.password
  if(!isPasswordValid){
    res.status(404).json({
      msg : "invalid email or password"
    })
  }
   const refreshToken=jwt.sign({
    id : user._id
  },config.JWT_KEY,{
    expiresIn : "7d"
  })
  const refreshTokenHash=crypto.createHash("sha256").update(refreshToken).digest("hex")
  const session= await sessionModel.create({
    user : user._id,
    refreshTokenHash : refreshTokenHash,  
    ip : req.ip,
    userAgent : req.headers["user-agent"]
  })
  const accessToken=jwt.sign({
    id : user._id,
    session : session._id
  },config.JWT_KEY,{
    expiresIn : "15m"
  })
  res.cookie("refreshToken",refreshToken,{
    httpOnly : true,
    secure : true,
    sameSite : "strict",
    maxAge : 7*24*60*60*1000
  })
  res.status(200).json({
    msg : "logged in successfully",
    user : user,
    accessToken
  })

}
export async function getMe(req,res){
  const token=req.headers.authorization.split(" ")[1]
  if(!token){
    res.status(409).json({
      msg : "token not found"
    })
  }
  const decoded=jwt.verify(token,config.JWT_KEY)
  const user= await userModel.findById(decoded.id)
  res.status(200).json({
    msg : "user fetched successfully",
    user : user
  })

  }
  export async function handleRefreshToken(req,res){
    const refreshToken=req.cookies.refreshToken
    if(!refreshToken){
      res.status(409).json({
        msg : "refresh token not found"
      })
    }
    const decoded=jwt.verify(refreshToken,config.JWT_KEY)
    const refreshTokenHash=crypto.createHash("sha256").update(refreshToken).digest("hex")
    const session=await sessionModel.findOne({
      refreshTokenHash,
      revoked : false
    })
    if(!session){
      res.status(409).json({
        msg : "session not found"
      })
    }
    const accessToken=jwt.sign({
      id : decoded.id
    },config.JWT_KEY,{
      expiresIn : "15m"
    })
    res.status(200).json({
      msg : "access token generated successfully",
      accessToken
    })
    const newRefreshToken=jwt.sign({
      id : decoded.id
    },config.JWT_KEY,{
      expiresIn : "7d"
    })
    const newRefreshTokenHash=crypto.createHash("sha256").update(newRefreshToken).digest("hex")
    session.refreshTokenHash=newRefreshTokenHash
    await session.save()  

    res.cookie("refreshToken",newRefreshToken,{
      httpOnly : true,
      secure : true,
      sameSite : "strict",
      maxAge : 7*24*60*60*1000
    })

  }
export async function logout(req,res){
  const refreshToken=req.cookies.refreshToken
  if(!refreshToken){
    res.status(409).json({
      msg : "refresh token not found"
    })
  }
  const refreshTokenHash=crypto.createHash("sha256").update(refreshToken).digest("hex")
  const session=await sessionModel.findOne({
    refreshTokenHash,
    revoked : false
  })
  if(!session){
    res.status(409).json({
      msg : "session not found"
    })
  }
  session.revoked=true
  await session.save()
  res.clearCookie("refreshToken")
  res.status(200).json({
    msg : "logged out successfully"
  })
}
export async function logoutAll(req,res){
  refreshToken=req.cookies.refreshToken
  if(!refreshToken){
    res.status(409).json({
      msg : "refresh token not found"
    })
  }
  const decoded=jwt.verify(refreshToken,config.JWT_KEY)
  await sessionModel.updateMany({
    user : decoded.id,
    revoked : false 
  },{
    revoked : true
  })
  res.clearCookie("refreshToken")
  res.status(200).json({
    msg : "logged out from all devices successfully"
  })
}
