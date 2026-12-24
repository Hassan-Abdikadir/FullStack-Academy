import mongoose from "mongoose";

const studyRoomSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        topic: {
            type: String,
            required: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        status: {
            type: String,
            enum: ["Live", "Ended"],
            default: "Live",
        },
    },
    {
        timestamps: true,
        collection: "study_rooms",
    }
);

const StudyRoom = mongoose.model("StudyRoom", studyRoomSchema, "study_rooms");
export default StudyRoom;
