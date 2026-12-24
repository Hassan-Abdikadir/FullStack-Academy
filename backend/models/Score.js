import mongoose from "mongoose";

const scoreSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        quizId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true,
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        score: {
            type: Number,
            required: true,
            min: 0,
        },
        totalPoints: {
            type: Number,
            required: true,
        },
        percentage: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        passed: {
            type: Boolean,
            default: false,
        },
        answers: [
            {
                questionId: { type: mongoose.Schema.Types.ObjectId },
                selectedAnswer: { type: String },
                isCorrect: { type: Boolean },
            },
        ],
        attemptNumber: {
            type: Number,
            default: 1,
        },
        timeTaken: {
            type: Number, // In seconds
            default: 0,
        },
    },
    {
        timestamps: true, // submittedAt via createdAt
        collection: "scores",
    }
);

const Score = mongoose.model("Score", scoreSchema, "scores");

export default Score;
