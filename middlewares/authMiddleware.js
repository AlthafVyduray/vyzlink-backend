import jwt from "jsonwebtoken"
import Recruiter from "../models/recruiter.js"

export const protectRoute = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) return res.status(401).json({ message: "No token provided" })
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        let user;

        if (decoded.role === "Recruiter") {
            user = await Recruiter.findById(decoded.id).select("-password")
        }
        else {
            return res.status(401).json({message: "No authority"})
        }

        if (!user) {
            return res.status(401).json({message: "User not found"})
        }

        req.user = user;
        req.role = decoded.role;

        next()

    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token", error: error.message });
    }
}

export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.role)) {
            return res.status(403).json({ message: "Forbidden: insufficient rights" });
        }

        next();
    }
}