import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        message: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            enum: ["enrollment", "assignment", "quiz", "certificate", "payment", "review", "system"],
            default: "system",
        },
        relatedId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null, // Reference to any related document
        },
        isRead: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true, // createdAt = notification time
        collection: "notifications",
    }
);

const Notification = mongoose.model("Notification", notificationSchema, "notifications");

export default Notification;
