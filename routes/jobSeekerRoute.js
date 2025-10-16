import express from "express"
import upload from "../middlewares/upload.js";
import {getProfile, getAllJobApplications, applyJob, registerJobSeeker} from "../controllers/jobSeekerController.js"
import {protectRoute, authorizeRoles} from '../middlewares/authMiddleware.js'


const handleMulterError = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err) {
        console.error("Multer upload error:", err);
        return res.status(400).json({
          message: "File upload failed",
          error: err.message || "Unknown upload error",
        });
      }
      next();
    });
  };
};

const router = express.Router()

router.get("/profile", protectRoute, authorizeRoles("jobseeker"), getProfile);
router.post(
  "/register",
  handleMulterError(
    upload.fields([
      { name: "resume", maxCount: 1 },
      { name: "adhar_front", maxCount: 1 },
      { name: "adhar_back", maxCount: 1 },
      { name: "pancard_front", maxCount: 1 },
      { name: "pancard_back", maxCount: 1 },
    ])
  ),
  registerJobSeeker
);

router.get("/applications", protectRoute, authorizeRoles("jobseeker"), getAllJobApplications);
router.post("/apply/:jobId", protectRoute, authorizeRoles("jobseeker"), applyJob);


export default router;