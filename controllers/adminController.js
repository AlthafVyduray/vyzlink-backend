import mongoose from "mongoose";
import Recruiter from "../models/recruiter.js"
import JobSeeker from "../models/jobSeeker.js"
import Job from "../models/job.js"
import JobCategory from "../models/jobCategory.js";
import Application from "../models/application.js"

import Notification from "../models/Notification.js";


export const getCounts = async (req, res) => {
  try {
    const recruiterCount = await Recruiter.countDocuments();
    const jobSeekerCount = await JobSeeker.countDocuments();
    const jobCount = await Job.countDocuments();
    
    return res.status(200).json({
      message: "Counts fetched successfully",
      counts: {
        recruiters: recruiterCount,
        jobSeekers: jobSeekerCount,
        jobs: jobCount,
      },
    });
  } catch (error) {
    console.log(error)
    return res.status(500).json({
      message: "Internal Server Error. Could not fetch counts",
      error: error.message,
    });
  }
};


export const getAllRecruiters = async (req, res) => {
  try {
    const recruiters = await Recruiter.find({}).select("-password");

    return res.status(200).json({ message: "Fetched recruiters details successfully", recruiters });
    
  } catch (error) {
    return res.status(500).json({message: "Internal Server Error. Could not fetch recruiters", error: error.message});
  }
};



export const getAllJobSeekers = async (req, res) => {
    try {
        const jobseekers = await JobSeeker.find({}).select("-password");

        return res.status(200).json({ message: "Fetched job seekers details successfully", jobseekers });

    } catch (error) {
        return res.status(500).json({message: "Internal Server Error. Could not fetch jobseekers", error: error.message});
    }
}



export const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find({});

        return res.status(200).json({ message: "Fetched jobs successfully", jobs });

    } catch (error) {
        return res.status(500).json({message: "Internal Server Error. Could not fetch jobs", error: error.message});
    }
}



export const deleteRecruiter = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Invalid Recruiter ID format" });
    }

    const deletedRecruiter = await Recruiter.findByIdAndDelete(id, { session }).select("-password");

    if (!deletedRecruiter) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Recruiter not found" });
    }

    // 1. Find all jobs created by this recruiter
    const jobs = await Job.find({ recruiter: id }, null, { session });

    // 2. Extract job IDs
    const jobIds = jobs.map((job) => job._id);

    // 3. Delete those jobs
    await Job.deleteMany({ recruiter: id }, { session });

    // 4. Delete applications related to those jobs
    await Application.deleteMany({ job: { $in: jobIds } }, { session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      message: "Recruiter, related jobs, and applications deleted successfully",
      recruiter: deletedRecruiter,
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      message: "Internal Server Error. Error deleting recruiter",
      error: error.message,
    });
  }
};




export const deleteJobSeeker = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Invalid Jobseeker ID format" });
    }

    const deletedJobSeeker = await JobSeeker.findByIdAndDelete(id, { session }).select("-password");

    if (!deletedJobSeeker) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Job Seeker not found" });
    }

    // Cascade delete applications of that job seeker
    await Application.deleteMany({ jobseeker: id }, { session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      message: "Job Seeker and related applications deleted successfully",
      jobSeeker: deletedJobSeeker,
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      message: "Internal Server Error. Error deleting jobseeker",
      error: error.message,
    });
  }
};



export const deleteJob = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Invalid Job ID format" });
    }

    const deletedJob = await Job.findByIdAndDelete(id, { session });

    if (!deletedJob) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Job not found" });
    }

    await Application.deleteMany({ job: id }, { session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      message: "Job and related applications deleted successfully",
      job: deletedJob,
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      message: "Internal Server Error. Error deleting job",
      error: error.message,
    });
  }
};


export const getJobCategories = async (req, res) => {
  try {
    const jobCategories = await JobCategory.find({});
    return res.status(200).json({jobCategories})
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
}

export const deleteJobCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Job Category ID format" });
    }
    
    const deletedJobCategory = await JobCategory.findByIdAndDelete(id);

    if (!deletedJobCategory) {
      return res.status(404).json({ message: "Job Category not found" });
    }

    return res.status(200).json({
      message: "Job Ctegory deleted successfully",
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      message: "Internal Server Error. Error deleting jobseeker",
      error: error.message,
    });
  }
}

export const createJobCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ message: "Name of the category is required" });
    }

    const category = await JobCategory.create({ name: name.trim() });

    return res.status(201).json({ message: "Job Category created successfully", category });
  } catch (error) {
      
    if (error.code === 11000) {
      // Duplicate key error
      return res.status(400).json({
        message: "Job Category with this name already exists",
      });
    }
      
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: "Validation failed", errors });
    }
      
    return res.status(500).json({
      message: "Internal Server Error. Could not create category",
      error: error.message,
    });
  }
};




export const getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 });

    res.status(200).json({
      message: "All notifications fetched successfully",
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};


export const addNotification = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const newNotification = new Notification({ message });
    await newNotification.save();

    res.status(201).json({
      message: "Notification added successfully",
      notification: newNotification,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};


export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Notification.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({ message: "Notification deleted successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};

