import dotenv from "dotenv"
import connectDB from "./db/index.js";
import { app } from "./app.js";
import { configureCloudinary } from "./utils/cloudinary.js";

dotenv.config({
  path: './.env'
})
configureCloudinary()
connectDB().then(() => {
  app.on('error', (error) => console.log(error))
  app.listen(process.env.PORT || 8000, () => {
    console.log(`Server is running on port ${process.env.PORT}`)
  })
}).catch((error) => console.log("MONGO DB CONNECTION FAILED !!", error))