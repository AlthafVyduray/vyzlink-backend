import express from "express"
import {getAllRecruiters, getAllJobSeekers, getAllJobs, getJobCategories, createJobCategory, deleteRecruiter, deleteJobSeeker, deleteJob, deleteJobCategory, getAllNotifications, addNotification, deleteNotification, getCounts} from "../controllers/adminController.js"

const router = express.Router()

router.get("/counts", getCounts);

router.get("/recruiters", getAllRecruiters);
router.get("/jobseekers", getAllJobSeekers);
router.get("/jobs", getAllJobs);
router.get("/job-categories", getJobCategories);
router.delete("/job-categories/:id", deleteJobCategory);
router.post("/job-categories", createJobCategory);
router.delete("/recruiters/:id", deleteRecruiter);
router.delete("/jobseekers/:id", deleteJobSeeker);
router.delete("/jobs/:id", deleteJob);

router.get("/notifications", getAllNotifications);
router.post("/notifications", addNotification);
router.delete("/notifications/:id", deleteNotification);



export default router;