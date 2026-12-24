import mongoose from "mongoose";

const logSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
    action: { type: String, required: true }, // e.g. "LOGIN_FAILED", "COURSE_PUBLISHED"
    message: { type: String, required: true },
    type: { 
        type: String, 
        enum: ["security", "user", "system", "content"], 
        default: "system" 
    },
    ipAddress: { type: String }
}, { 
    timestamps: true,
    collection: "logs"
});

export default mongoose.model("Log", logSchema, "logs");
