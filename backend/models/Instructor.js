import mongoose from "mongoose";

const instructorSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        name: { type: String, required: true },
        title: { type: String, required: true },
        bio: { type: String, required: true },
        image: { type: String },
        department: { type: String, required: true },
        specialtyIcon: { type: String, default: "Code" },
        students: { type: String, default: "0" },
        coursesCount: { type: String, default: "0" },
        rating: { type: String, default: "0.0" },
        skills: [{ type: String }],
    },
    { timestamps: true }
);

const Instructor = mongoose.model("Instructor", instructorSchema);
export default Instructor;
