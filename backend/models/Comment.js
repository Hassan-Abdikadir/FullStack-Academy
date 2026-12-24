import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
    {
        blog: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Blog",
            required: true,
        },
        user: {
            type: String, // Storing as string for now if simplified, or ref: "User"
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        timestamp: {
            type: Date,
            default: Date.now,
        },
        replies: [
            {
                user: {
                    type: String,
                    required: true,
                },
                content: {
                    type: String,
                    required: true,
                },
                timestamp: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
    },
    {
        timestamps: true,
        collection: "comments",
    }
);

const Comment = mongoose.model("Comment", commentSchema, "comments");

export default Comment;
