import express from "express"
import { getAllJobs, getJobDetailsById, getJobsByFiltering, getJobCategories } from "../controllers/jobControllers.js";


const router = express.Router()

router.get("/", getAllJobs);
router.get("/search", getJobsByFiltering);
router.get("/job-categories", getJobCategories);
router.get("/:id", getJobDetailsById);


export default router