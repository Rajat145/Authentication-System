import  config  from "./config.js";
import mongoose from "mongoose";

async function connectDB(){
  try {
    await mongoose.connect(config.MONGO_URL)
    console.log("database successfully connected")
  } catch (error) {
    console.log("database not connected due to ",error)
  }
}

export default connectDB