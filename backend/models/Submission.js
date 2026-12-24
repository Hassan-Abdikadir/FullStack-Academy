import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
    {
        assignmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Assignment",
            required: true,
        },
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        content: {
            type: String,
            required: true, // Could be a link, text, or file path
        },
        fileUrl: {
            type: String,
            default: null,
        },
        status: {
            type: String,
            enum: ["pending", "submitted", "graded", "resubmission_requested"],
            default: "submitted",
        },
        grade: {
            type: Number, // Percentage or points
            default: null,
        },
        feedback: {
            type: String,
            default: "",
        },
        gradedAt: {
            type: Date,
            default: null,
        },
        gradedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        }
    },
    {
        timestamps: true,
        collection: "submissions",
    }
);

// Prevent duplicate submissions for the same assignment by the same student
submissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

const Submission = mongoose.model("Submission", submissionSchema, "submissions");

export default Submission;
