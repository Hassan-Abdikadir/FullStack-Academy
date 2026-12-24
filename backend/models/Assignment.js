import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        lessonId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Lesson",
            default: null,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
        },
        attachmentUrl: {
            type: String,
            default: null, // URL to the assignment file/resource
        },
        dueDate: {
            type: Date,
            default: null,
        },
        points: {
            type: Number,
            default: 100,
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
        timestamps: true, // Adds createdAt and updatedAt
        collection: "assignments",
    }
);

const Assignment = mongoose.model("Assignment", assignmentSchema, "assignments");

export default Assignment;
