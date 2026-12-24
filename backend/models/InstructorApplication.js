import mongoose from "mongoose";

const instructorApplicationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        city: { type: String },
        country: { type: String },
        
        currentRole: { type: String, required: true },
        company: { type: String },
        yearsExp: { type: String, required: true },
        education: { type: String, required: true },
        certifications: { type: String },

        department: { type: String, required: true },
        skills: [{ type: String }],
        teachLanguages: [{ type: String }],
        courseIdeas: { type: String, required: true },
        availability: { type: String },

        linkedin: { type: String },
        github: { type: String },
        portfolio: { type: String },
        youtube: { type: String },
        bio: { type: String },
        
        agreeTerms: { type: Boolean, required: true },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
        },
        rejectionReason: {
            type: String,
            default: "",
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        reviewedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

const InstructorApplication = mongoose.model("InstructorApplication", instructorApplicationSchema);
export default InstructorApplication;
