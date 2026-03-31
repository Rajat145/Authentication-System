import mongoose from "mongoose";

const userSchema= new mongoose.Schema({
  username :{
    type : String,
    required : [true,"username name required"],
    unique : [true,"username exist"]
  },
  email : {
    type : String,
    required : [true,"email required"],
    unique : [true,"email exist"]
  },
  password :{
    type : String,
    required: [true,"password required"]
  }
})

const userModel=mongoose.model("user",userSchema)

export default userModel