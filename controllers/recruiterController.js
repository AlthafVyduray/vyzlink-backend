import Job from "../models/job.js";
import JobSeeker from "../models/jobSeeker.js";
import Recruiter from "../models/recruiter.js";
import Application from "../models/application.js";
import mongoose from "mongoose";


export const registerRecruiter = async (req, res) => {
  try {
    // accept JSON body (ensure express.json() middleware is used)
    const payload = req.body;

    // Optional: server-side quick sanity checks (you may already validate in frontend)
    if (!payload.name || !payload.email || !payload.password) {
      return res.status(400).json({ message: "Name, email and password are required." });
    }

    // Create recruiter
    const recruiter = new Recruiter({
      name: payload.name,
      email: payload.email,
      password: payload.password, // will be hashed by pre 'save'
      phone: payload.phone,
      adhar_no: payload.adhar_no,
      pancard_no: payload.pancard_no,
      account_type: payload.account_type || "individual",
      company_name: payload.company_name,
      gst_number: payload.gst_number,
      company_address: payload.company_address,
      company_pincode: payload.company_pincode,
      company_city: payload.company_city,
      company_district: payload.company_district,
      company_state: payload.company_state,
    });

    await recruiter.save();

    // Remove password before sending response
    const r = recruiter.toObject();
    delete r.password;

    return res.status(201).json({ message: "Recruiter registered", recruiter: r });
  } catch (err) {
    // Duplicate key (11000)
    if (err.code === 11000) {
      const duplicateField = Object.keys(err.keyValue)[0];
      return res.status(409).json({ message: `${duplicateField} already exists`, field: duplicateField });
    }

    // Validation errors
    if (err.name === "ValidationError") {
      const errors = Object.keys(err.errors).reduce((acc, key) => {
        acc[key] = err.errors[key].message;
        return acc;
      }, {});
      console.log(errors)
      console.log("hello")
      return res.status(400).json({ message: "Validation failed", errors });
    }
    console.log(err.message)
    console.error("Register recruiter error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getProfile = (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(401).json({ message: "Not authenticated" });
        }
        return res.status(200).json({user})
    } catch (error) {
        return res.status(500).json({message: "Internal Server Error. Could not fetch profile", error: error.message}); 
    }
}

export const updateProfile = async (req, res) => {
    const { company_name, email, phone, industry, location } = req.body;

    try {
        const user = req.user;

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (email) {
            const existingUser = await JobSeeker.findOne({ email });
            if (existingUser && existingUser._id.toString() !== user._id.toString()) {
                return res.status(400).json({ message: "User with this email already exists" });
            }
            user.email = email;
        }

        if (phone) user.phone = phone;
        if (company_name) user.company_name = company_name;
        if (industry) user.industry = industry;
        if (location) user.location = location;

        await user.save();

        return res.status(200).json({ message: "Profile updated successfully", user });

    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error. Could not update profile", error: error.message });
    }
}

export const createJob = async (req, res) => {

    try {
        const { title, category, description, location, skills_required, application_deadline, status, employment_type, salary_range, } = req.body;

        const user = req.user;
        if (!user) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        const job = await Job.create({
            title,
            category,
            description,
            location,
            skills_required,
            application_deadline,
            status,
            employment_type,
            salary_range,
            recruiter: user._id
        })

        return res.status(201).json({message: "Job created successfully", job})

    } catch (error) {
        if (error.name === "ValidationError") {
            const errors = Object.values(error.errors).map((err) => err.message);
            return res.status(400).json({ message: "Validation failed", errors });
        }
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

export const getAllCreatedJobs = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        const jobs = await Job.find({ recruiter: user._id }).populate("category");

        return res.status(200).json({message: "Jobs fetched successfully", jobs})

    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

export const getApplicants = async (req, res) => {
    const { jobId } = req.params;

    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({ message: "Invalid Job ID" });
        }

        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: "Job not found" });
        }

        if (job.recruiter.toString() !== user._id.toString()) {
            return res.status(403).json({ message: "Forbidden: Not authorized to view applicants" });
        }

        const applicants = await Application.find({ job: jobId }).populate("jobSeeker", "-password");

        return res.status(200).json({message: "Applications fetched successfully", applicants})

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}



export const updateJob = async (req, res) => {
  const { jobId } = req.params;
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Not authenticated" });

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid Job ID" });
    }

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.recruiter.toString() !== user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: Not authorized to update this job" });
    }

    // Build update object only with allowed fields
    const {
      title,
      category,
      description,
      location,
      skills_required,
      application_deadline,
      status,
      employment_type,
      salary_range
    } = req.body;

    const updates = {};

    if (typeof title !== "undefined") updates.title = title;
    if (typeof category !== "undefined") updates.category = category;
    if (typeof description !== "undefined") updates.description = description;
    if (typeof location !== "undefined") updates.location = location;

    if (typeof skills_required !== "undefined") {
      if (Array.isArray(skills_required)) updates.skills_required = skills_required;
      else if (typeof skills_required === "string")
        updates.skills_required = skills_required
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
    }

    if (typeof application_deadline !== "undefined" && application_deadline !== "") {
      const date = new Date(application_deadline);
      if (isNaN(date.getTime())) {
        return res.status(400).json({ message: "Invalid application_deadline" });
      }
      updates.application_deadline = date.toISOString();
    } else if (application_deadline === "") {
      // allow explicit clearing
      updates.application_deadline = undefined;
    }

    if (typeof status !== "undefined") updates.status = status;
    if (typeof employment_type !== "undefined") updates.employment_type = employment_type;

    if (typeof salary_range !== "undefined") {
      // Accept either object or parts
      if (salary_range && typeof salary_range === "object") {
        const min = typeof salary_range.min !== "undefined" ? Number(salary_range.min) : undefined;
        const max = typeof salary_range.max !== "undefined" ? Number(salary_range.max) : undefined;
        updates.salary_range = {};
        if (!Number.isNaN(min)) updates.salary_range.min = min;
        if (!Number.isNaN(max)) updates.salary_range.max = max;
      } else {
        updates.salary_range = undefined;
      }
    }

    // Remove undefined keys so Mongoose won't set them to undefined unintentionally
    Object.keys(updates).forEach((k) => {
      if (typeof updates[k] === "undefined") delete updates[k];
    });

    const updatedJob = await Job.findByIdAndUpdate(jobId, updates, {
      new: true,
      runValidators: true,
    }).populate("category");

    return res.status(200).json({ message: "Job updated successfully", job: updatedJob });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: "Validation failed", errors });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const deleteJob = async (req, res) => {
  const { jobId } = req.params;
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Not authenticated" });

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid Job ID" });
    }

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.recruiter.toString() !== user._id.toString()) {
      return res.status(403).json({ message: "Forbidden: Not authorized to delete this job" });
    }

    // delete job
    await Job.findByIdAndDelete(jobId);

    // delete related applications (optional but usually desired)
    const result = await Application.deleteMany({ job: jobId });

    return res.status(200).json({
      message: "Job deleted successfully",
      deletedApplications: result.deletedCount ?? 0,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
