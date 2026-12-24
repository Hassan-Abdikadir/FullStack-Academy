import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        sectionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Section",
            default: null,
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
        videoUrl: {
            type: String,
            default: null,
        },
        duration: {
            type: Number,
            default: 0, // In minutes
        },
        order: {
            type: Number,
            default: 0, // Lesson order within the course
        },
        resources: [
            {
                title: { type: String },
                url: { type: String },
            },
        ],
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
        collection: "lessons",
    }
);

const Lesson = mongoose.model("Lesson", lessonSchema, "lessons");

export default Lesson;
