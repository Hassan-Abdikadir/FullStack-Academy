import mongoose from "mongoose";

const calendarEventSchema = new mongoose.Schema(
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
        type: {
            type: String,
            enum: ["live", "assignment", "quiz", "custom"],
            default: "custom",
        },
        date: {
            type: String,
            required: true,
        },
        time: {
            type: String,
            default: "12:00 PM",
        },
        course: {
            type: String,
            default: "General",
        },
        instructor: {
            type: String,
            default: "Instructor",
        },
        link: {
            type: String,
            default: "#",
        },
    },
    {
        timestamps: true,
        collection: "calendar_events",
    }
);

const CalendarEvent = mongoose.model("CalendarEvent", calendarEventSchema, "calendar_events");
export default CalendarEvent;
