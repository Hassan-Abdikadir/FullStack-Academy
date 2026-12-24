import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        icon: {
            type: String,
            default: "📚",
        },
        color: {
            type: String,
            default: "#0563f3",
        },
        description: {
            type: String,
            default: "",
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
    },
    {
        timestamps: true,
        collection: "categories",
    }
);

const Category = mongoose.model("Category", categorySchema, "categories");

export default Category;
