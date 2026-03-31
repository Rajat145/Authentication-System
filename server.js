import app from "./src/app.js"
import express from "express"
import connectDB from "./src/config/db.js"
connectDB()
app.use(express.json())
app.listen(8000,()=>{
  console.log("server started successfully")
})