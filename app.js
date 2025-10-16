import express from "express"
import connectDB from "./lib/db.js"
import dotenv from "dotenv"
import cookieParser from "cookie-parser";
import cors from "cors"


import authRoute from "./routes/authRoute.js"
import jobSeekerRoute from "./routes/jobSeekerRoute.js"
import recruiterRoute from "./routes/recruiterRoute.js"
import jobRoute from "./routes/jobRoute.js"
import adminRoute from "./routes/adminRoute.js"

dotenv.config()

const PORT = process.env.PORT || 5000

const app = express()


app.use(cors({
  origin: 'http://localhost:5173', // Your frontend URL
  credentials: true // Allow cookies/auth headers
}));
app.use(express.json());
app.use(cookieParser());



app.use("/api/auth", authRoute);
app.use("/api/job-seekers", jobSeekerRoute);
app.use("/api/recruiters", recruiterRoute);
app.use("/api/jobs", jobRoute);
app.use("/api/admin", adminRoute);



app.listen(5000, async () => {
  await connectDB();
  console.log("App is running on port : ", PORT);
})