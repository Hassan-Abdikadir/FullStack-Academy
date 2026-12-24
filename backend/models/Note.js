import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        course: {
            type: String,
            default: "General Studies",
        },
        category: {
            type: String,
            default: "General",
        },
        content: {
            type: String,
            default: "",
        },
        tags: [
            {
                type: String,
            },
        ],
    },
    {
        timestamps: true,
        collection: "notes",
    }
);

const Note = mongoose.model("Note", noteSchema, "notes");
export default Note;
