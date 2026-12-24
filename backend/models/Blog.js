import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
        },
        excerpt: {
            type: String,
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        thumbnail: {
            type: String,
            required: true,
        },
        author: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
            enum: [
                "Programming",
                "Frontend Development",
                "Backend Development",
                "Databases",
                "APIs",
                "Cybersecurity",
                "Artificial Intelligence",
                "Career & Learning Tips",
            ],
        },
        tags: [
            {
                type: String,
            },
        ],
        readingTime: {
            type: String,
            required: true,
        },
        publishedDate: {
            type: Date,
            default: Date.now,
        },
        views: {
            type: Number,
            default: 0,
        },
        likes: {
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
        collection: "blogs",
    }
);

const Blog = mongoose.model("Blog", blogSchema, "blogs");

export default Blog;
