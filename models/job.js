import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true
  },
  
  category: {
    type: String,
  },
  
  description: {
    type: String,
  },

  location: {
    type: String,
  },

  skills_required: [{
    type: String,
    trim: true
  }],

  application_deadline: {
    type: Date
  },
  
  status: {
    type: String,
    enum: ["Open", "Closed", "Draft"],
    default: "Open"
  },


  employment_type: {
    type: String,
    enum: ["Full-time", "Part-time", "Internship"],
    required: true
  },

  salary_range: {
    min: { type: Number },
    max: { type: Number }
  },

  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Recruiter", 
    required: true
  }

}, { timestamps: true });

const Job = mongoose.model("Job", jobSchema);

export default Job;
