import express from "express"
import { authorizeRoles, protectRoute } from "../middlewares/authMiddleware.js";

import { getProfile, updateProfile, createJob, getAllCreatedJobs, getApplicants, updateJob, deleteJob, registerRecruiter  } from "../controllers/recruiterController.js";

const router = express.Router()

router.post("/register", registerRecruiter);
router.get("/profile", protectRoute, authorizeRoles("Recruiter"), getProfile);
router.put("/profile", protectRoute, authorizeRoles("Recruiter"), updateProfile);
router.post("/jobs", protectRoute, authorizeRoles("Recruiter"), createJob);
router.get("/jobs", protectRoute, authorizeRoles("Recruiter"), getAllCreatedJobs);
router.get("/jobs/:jobId/applicants", protectRoute, authorizeRoles("Recruiter"), getApplicants);
router.put("/jobs/:jobId", protectRoute, authorizeRoles("Recruiter"), updateJob);
router.delete("/jobs/:jobId", protectRoute, authorizeRoles("Recruiter"), deleteJob);



export default router;