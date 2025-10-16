import mongoose from "mongoose";

const jobSeekerSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },
    middle_name: { type: String, trim: true },
    last_name: { type: String, trim: true },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },

    phone: { type: String, trim: true },
    alternate_phone: { type: String, trim: true },

    address: { type: String, trim: true },
    pincode: { type: String, trim: true },
    city: { type: String, trim: true },
    district: { type: String, trim: true },
    state: { type: String, trim: true },

    adhar_no: { type: String, trim: true },
    pancard_no: { type: String, trim: true },

    linkedIn: { type: String, trim: true },
    highest_education: { type: String },
    experience: {type: String},
    education: [
      {
        degree: { type: String, trim: true },
        major: { type: String, trim: true },
        university: { type: String, trim: true },
        graduation_year: { type: Number },
      },
    ],

    work_experience: [
      {
        job_title: { type: String, trim: true },
        company: { type: String, trim: true },
        start_date: { type: Date },
        end_date: { type: Date },
        responsibilities: { type: String, trim: true },
      },
    ],

    skills_and_qualifications: {
      type: [String], // ["JavaScript", "React"]
      default: [],
    },

    job_preferences: [
      {
        type: String,
      },
    ],

    attachments: {
      resume: { type: String },       // Cloudinary file URL
      adhar_front: { type: String },
      adhar_back: { type: String },
      pancard_front: { type: String },
      pancard_back: { type: String },
    },
  },
  { timestamps: true }
);

const JobSeeker = mongoose.model("JobSeeker", jobSeekerSchema);
export default JobSeeker;
