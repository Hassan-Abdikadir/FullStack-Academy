import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        order: {
            type: Number,
            default: 0,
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
        collection: "sections",
    }
);

// Index for faster lookups
sectionSchema.index({ courseId: 1, order: 1 });

const Section = mongoose.model("Section", sectionSchema, "sections");

export default Section;
