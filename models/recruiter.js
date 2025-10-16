// models/Recruiter.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const recruiterSchema = new mongoose.Schema(
  {
    // Contact / account owner
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "please enter a valid email"],
    },

    password: {
      type: String,
      required: [true, "password is required"],
      minlength: [6, "password must be at least 6 characters"],
    },

    phone: {
      type: String,
      unique: true,
      trim: true,
      match: [/^[0-9]{10}$/, "please enter a valid 10-digit phone number"],
    },

    // Identity numbers
    adhar_no: {
      type: String,
      trim: true,
      match: [/^\d{12}$/, "Aadhaar number must be 12 digits"],
      sparse: true,
    },

    pancard_no: {
      type: String,
      trim: true,
      uppercase: true,
      match: [/^[A-Z]{5}[0-9]{4}[A-Z]$/, "please enter a valid PAN (e.g. ABCDE1234F)"],
      sparse: true,
    },

    // account type: individual or company
    account_type: {
      type: String,
      enum: ["individual", "company"],
      default: "individual",
    },

    // Company-specific fields (conditionally required when account_type === 'company')
    company_name: {
      type: String,
      trim: true,
      required: [
        function () {
          return this.account_type === "company";
        },
        "company_name is required for company accounts",
      ],
    },

    gst_number: {
      type: String,
      trim: true,
      uppercase: true,
      required: [
        function () {
          return this.account_type === "company";
        },
        "gst_number is required for company accounts",
      ],
      match: [/^[0-9A-Z]{15}$/, "please enter a valid GSTIN (15 characters)"],
      sparse: true,
    },

    company_address: {
      type: String,
      trim: true,
      required: [
        function () {
          return this.account_type === "company";
        },
        "company_address is required for company accounts",
      ],
    },

    company_pincode: {
      type: String,
      trim: true,
      required: [
        function () {
          return this.account_type === "company";
        },
        "company_pincode is required for company accounts",
      ],
      match: [/^\d{6}$/, "please enter a valid 6-digit pincode"],
    },

    company_city: {
      type: String,
      trim: true,
      required: [
        function () {
          return this.account_type === "company";
        },
        "company_city is required for company accounts",
      ],
    },

    company_district: {
      type: String,
      trim: true,
      required: [
        function () {
          return this.account_type === "company";
        },
        "company_district is required for company accounts",
      ],
    },

    company_state: {
      type: String,
      trim: true,
      required: [
        function () {
          return this.account_type === "company";
        },
        "company_state is required for company accounts",
      ],
    },
  },
  { timestamps: true }
);

// PRE-SAVE HOOK: hash password if modified
recruiterSchema.pre("save", async function (next) {
  try {
    if (!this.isModified("password")) return next();
    const saltRounds = Number(process.env.SALT_ROUNDS) || 10;
    const salt = await bcrypt.genSalt(saltRounds);
    const hash = await bcrypt.hash(this.password, salt);
    this.password = hash;
    return next();
  } catch (err) {
    return next(err);
  }
});

// Instance method to check password
recruiterSchema.methods.comparePassword = async function (plain) {
  return bcrypt.compare(plain, this.password);
};

const Recruiter = mongoose.model("Recruiter", recruiterSchema);
export default Recruiter;
