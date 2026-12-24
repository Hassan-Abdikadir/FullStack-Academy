import mongoose from "mongoose";

const liveSessionSchema = new mongoose.Schema(
    {
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        instructorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
        },
        scheduledAt: {
            type: Date,
            required: true,
        },
        duration: {
            type: Number, // in minutes
            default: 60,
        },
        meetingLink: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ["upcoming", "live", "ended", "cancelled"],
            default: "upcoming",
        },
        attendees: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],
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
        collection: "livesessions",
    }
);

const LiveSession = mongoose.model("LiveSession", liveSessionSchema, "livesessions");

export default LiveSession;
