import mongoose from "mongoose";

const flashcardSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        category: {
            type: String,
            default: "General",
        },
        question: {
            type: String,
            required: true,
        },
        answer: {
            type: String,
            required: true,
        },
        isMastered: {
            type: Boolean,
            default: false,
        },
        lastReviewedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
        collection: "flashcards",
    }
);

const Flashcard = mongoose.model("Flashcard", flashcardSchema, "flashcards");
export default Flashcard;
