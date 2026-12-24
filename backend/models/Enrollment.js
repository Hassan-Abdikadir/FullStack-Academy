import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // FK to student
            required: true,
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course", // FK to course
            required: true,
        },
        progressPercentage: {
            type: Number,
            default: 0, // 0-100
            min: 0,
            max: 100,
        },
        completedLessons: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Lesson",
            },
        ],
        completedLessonsTimestamps: [
            {
                lessonId: { type: mongoose.Schema.Types.ObjectId, ref: "Lesson" },
                completedAt: { type: Date, default: Date.now },
            },
        ],
        status: {
            type: String,
            enum: ["active", "completed", "dropped"],
            default: "active",
        },
        enrolledAt: {
            type: Date,
            default: Date.now,
        },
        completedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: false,
        collection: "enrollments",
    }
);

// Ensure a student can only enroll once per course
enrollmentSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

const Enrollment = mongoose.model("Enrollment", enrollmentSchema, "enrollments");

export default Enrollment;
