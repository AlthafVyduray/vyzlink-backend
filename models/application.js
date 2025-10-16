import mongoose from "mongoose"

const applicationSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
        required: [true, "Job field is required"],
    },

    jobSeeker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "JobSeeker",
        required: [true, "Job Seeker Id is required"]
    },
    resume: {
        type: String,
    },
    cover_letter: {
        type: String
    },
    status: {
        type: String,
        enum: ["Applied", "Under Review", "Interview", "Rejected", "Hired"],
        default: "Applied",
    }

}, { timestamps: true })


const Application = mongoose.model("Application", applicationSchema);

export default Application;