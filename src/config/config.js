import dotenv from "dotenv"

dotenv.config()
if(!process.env.MONGO_URL){
  throw new Error("MONGO_URL not found in environment variables");
  
}
if(!process.env.JWT_KEY){
  throw new Error("JWT_KEY not found in environment variables");
  
}
const config={
  MONGO_URL : process.env.MONGO_URL,
  JWT_KEY : process.env.JWT_KEY
}


export default config