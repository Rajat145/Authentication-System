import { Router } from "express";
import { getMe,handleRefreshToken, register,logout,logoutAll, login } from "../controllers/auth.controllers.js";
const authRouter=Router()

authRouter.post("/register",register)
authRouter.get("/get-me",getMe)
authRouter.get("/refresh-token",handleRefreshToken)
authRouter.get("/logout",logout)
authRouter.get("/logout-all",logoutAll)
authRouter.post("/login",login)

export default authRouter