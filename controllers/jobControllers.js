import mongoose from "mongoose";
import Job from "../models/job.js"
import JobCategory from "../models/jobCategory.js"


export const getAllJobs = async (req, res) => {
  try {
    const { keyword, location } = req.query;
    const k = (keyword || "").trim();
    const loc = (location || "").trim();

    // If no search params, return all jobs (existing behavior)
    if (!k && !loc) {
      const jobs = await Job.find({}).populate("recruiter").populate("category");
      if (!jobs || jobs.length === 0) {
        return res.status(200).json({ message: "No jobs available right now", jobs: [] });
      }
      return res.status(200).json({ jobs });
    }

    // Try text search first (preferred for relevance) and fall back to regex if it fails
    // Text search block
    if (k) {
      try {
        // Use $text and request textScore for sorting by relevance
        const textFilter = { $text: { $search: k } };
        if (loc) textFilter.location = { $regex: loc, $options: "i" };

        const jobs = await Job.find(textFilter, { score: { $meta: "textScore" } })
          .populate("recruiter")
          .populate("category")
          .sort({ score: { $meta: "textScore" }, createdAt: -1 })
          .exec();

        if (!jobs || jobs.length === 0) {
          return res.status(200).json({ message: "No jobs matched your search", jobs: [] });
        }
        return res.status(200).json({ jobs });
      } catch (err) {
        // If $text failed (likely no text index), fall through to regex fallback
        // console.warn("Text search failed, falling back to regex search:", err.message);
      }
    }

    // Regex fallback (or when only location is provided)
    const regexFilter = [];

    if (k) {
      // search title, description and skills (skills is an array)
      regexFilter.push({ title: { $regex: k, $options: "i" } });
      regexFilter.push({ description: { $regex: k, $options: "i" } });
      regexFilter.push({ skills_required: { $elemMatch: { $regex: k, $options: "i" } } });
      regexFilter.push({ category: { $regex: k, $options: "i" } });
    }

    const finalFilter = {};
    if (regexFilter.length) finalFilter.$or = regexFilter;
    if (loc) finalFilter.location = { $regex: loc, $options: "i" };

    const jobs = await Job.find(finalFilter).populate("recruiter").populate("category").sort({ createdAt: -1 }).exec();

    if (!jobs || jobs.length === 0) {
      return res.status(200).json({ message: "No jobs matched your search", jobs: [] });
    }

    return res.status(200).json({ jobs });
  } catch (error) {
    console.error("GET /jobs error:", error);
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};




export const getJobDetailsById = async (req, res) => {
  const { id } = req.params;
  try {

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Job ID format" });
    }

    const job = await Job.findById(id).populate("recruiter").populate("category");

    if (!job) {
      return res.status(404).json({message: "This job doesn't exist"})
    }

    res.status(200).json({job})
  } catch (error) {
    res.status(500).json({message: "Internal Server Error", error: error.message});
  }
}



export const getJobsByFiltering = async (req, res) => {
  try {
    const { keyword, location } = req.query;

    let query = {};

    if (keyword || location) {
      query = {
        $and: []
      };

      if (keyword) {
        query.$and.push({
          $or: [
            { title: { $regex: keyword, $options: "i" } },
            { description: { $regex: keyword, $options: "i" } },
            { employment_type: { $regex: keyword, $options: "i" } },
            { skills_required: { $regex: keyword, $options: "i" } }
          ]
        });
      }

      if (location) {
        query.$and.push({
          location: { $regex: location, $options: "i" }
        });
      }
    }

    const jobs = await Job.find(query).populate("recruiter").populate("category");

    if (!jobs.length) {
      return res.status(404).json({ message: "No jobs found" });
    }

    res.status(200).json({
      message: "Jobs fetched successfully",
      jobs
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching jobs", error });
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



