import Application from "../models/application.js";
import JobSeeker from "../models/jobSeeker.js";
import Job from "../models/job.js";
import mongoose from "mongoose";

export const getProfile = (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res
      .status(500)
      .json({
        message: "Internal Server Error. Could not fetch profile",
        error: error.message,
      });
  }
};

export const registerJobSeeker = async (req, res) => {
    try {
    const {
      first_name,
      middle_name,
      last_name,
      email,
      password, // if needed
      phone,
      alternate_phone,
      address,
      pincode,
      city,
      district,
      state,
      adhar_no,
      pancard_no,
      linkedInOrSocialMedia,
      experience,
      highest_education,
    } = req.body;

    // Parse arrays
    const education = JSON.parse(req.body.education || "[]");
    const work_experience = JSON.parse(req.body.work_experience || "[]");
    const skills_and_qualifications = JSON.parse(
      req.body.skills_and_qualifications || "[]"
    );
    const job_preferences = JSON.parse(req.body.job_preferences || "[]");

    // ✅ Files (from multer upload.fields)
    const files = req.files || {};
    const attachments = {
      resume: files.resume?.[0]?.path || null,
      adhar_front: files.adhar_front?.[0]?.path || null,
      adhar_back: files.adhar_back?.[0]?.path || null,
      pancard_front: files.pancard_front?.[0]?.path || null,
      pancard_back: files.pancard_back?.[0]?.path || null,
    };

    const jobSeeker = await JobSeeker.create({
      first_name,
      middle_name,
      last_name,
      email,
      password,
      phone,
      alternate_phone,
      address,
      pincode,
      city,
      district,
      state,
      adhar_no,
      pancard_no,
      linkedInOrSocialMedia,
      highest_education,
      experience,
      education,
      work_experience,
      skills_and_qualifications,
      job_preferences,
      attachments,
    });

    return res.status(201).json({
      message: "Profile created successfully",
      user: jobSeeker,
    });
  } catch (error) {
    console.log("Caught error:", error);
      console.log("Error name:", error.name);
      console.dir(error, { depth: null });

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      console.error("Create profile validation error:", errors);
      return res.status(400).json({
        message: "Validation failed",
        errors,
      });
    }

    console.log("hello4");
    console.error("Create profile error:", error);

    return res.status(500).json({
      message: "Internal Server Error. Could not create profile",
      error: error.message,
    });
  }
};

export const getAllJobApplications = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const job_applications = await Application.find({ jobSeeker: user._id })
      .populate("job")
      .sort({ createdAt: -1 });

    return res.status(200).json({ job_applications });
  } catch (error) {
    return res
      .status(500)
      .json({
        message: "Internal Server Error. Could not fetch applications",
        error: error.message,
      });
  }
};

export const applyJob = async (req, res) => {
  const { jobId } = req.params;
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid Job ID format" });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const alreadyApplied = await Application.findOne({
      job: jobId,
      jobSeeker: user._id,
    });
    if (alreadyApplied) {
      return res
        .status(400)
        .json({ message: "You already applied to this job" });
    }

    const appliedJob = new Application({
      job: jobId,
      jobSeeker: user._id,
      resume: user.attachments?.resume || null,
    });

    await appliedJob.save();

    await appliedJob.populate("job");

    return res
      .status(201)
      .json({ message: "Application submitted successfully", appliedJob });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      console.log(errors);
      return res.status(400).json({ message: "Validation failed", errors });
    }
    return res
      .status(500)
      .json({
        message: "Internal Server Error. Could not apply to job",
        error: error.message,
      });
  }
};
