import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
    questionText: {
        type: String,
        required: true,
    },
    options: [
        {
            type: String,
            required: true,
        },
    ],
    correctAnswer: {
        type: String,
        required: true, // Must match one of the options
    },
    points: {
        type: Number,
        default: 1,
    },
});

const quizSchema = new mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        lessonId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Lesson",
            default: null, // Optional: link to a specific lesson
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
        },
        questions: [questionSchema],
        totalPoints: {
            type: Number,
            default: 0,
        },
        passingScore: {
            type: Number,
            default: 50, // Percentage required to pass
        },
        timeLimit: {
            type: Number,
            default: null, // In minutes, null = no limit
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        collection: "quizzes",
    }
);

const Quiz = mongoose.model("Quiz", quizSchema, "quizzes");

export default Quiz;
