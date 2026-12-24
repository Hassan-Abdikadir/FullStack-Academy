import mongoose from "mongoose";

const mockInterviewSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        topic: {
            type: String,
            required: true,
        },
        score: {
            type: Number,
            default: 0,
        },
        transcript: [
            {
                question: String,
                userAnswer: String,
                aiFeedback: String,
            },
        ],
        feedback: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
        collection: "mock_interviews",
    }
);

const MockInterview = mongoose.model("MockInterview", mockInterviewSchema, "mock_interviews");
export default MockInterview;
