import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        course: {
            type: String,
            default: "Self Project",
        },
        repoUrl: {
            type: String,
            required: true,
        },
        stars: {
            type: Number,
            default: 5,
        },
        status: {
            type: String,
            enum: ["Pending Review", "Reviewed", "Approved"],
            default: "Pending Review",
        },
    },
    {
        timestamps: true,
        collection: "projects",
    }
);

const Project = mongoose.model("Project", projectSchema, "projects");
export default Project;
