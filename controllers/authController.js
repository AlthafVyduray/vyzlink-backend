import JobSeeker from "../models/jobSeeker.js";
import Recruiter from "../models/recruiter.js";
import { generateToken } from "../utils/authUtils.js"


export const login = async (req, res) => {
  const { email, password } = req.body;

  try {

   const role = "Recruiter"

    const recruiter = await Recruiter.findOne({ email });
  
    if (!recruiter) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    

    const isPasswordCorrect = await recruiter.comparePassword(password);
    
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate token
    const token = generateToken(recruiter, role);
    
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict"
    }); 

    // Remove password before sending back
    const userObj = recruiter.toObject();
    delete userObj.password;

    return res.status(200).json({ user: userObj, role });
  } catch (error) {
    return res.status(500).json({message: "Internal Server Error. Login failed", error: error.message});
  }
};


export const logout = (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // only https in production
      sameSite: "strict",
    });
    return res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    return res.status(500).json({message: "Internal Server Error. Logout failed", error: error.message});
  }
};


export const getAuthUser = (req, res) => {
  try {
    const user = req.user;
    const role = req.role;

    if (!user || !role) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    return res.status(200).json({ user, role });
  } catch (error) {
    return res.status(500).json({message: "Internal Server Error. Could not fetch authenticated user",error: error.message,});
  }
};


