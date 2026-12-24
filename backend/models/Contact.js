import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },
        name: {
            type: String,
            required: [true, "Please add a name"],
            trim: true,
            maxLength: [50, "Name cannot be more than 50 characters"],
        },
        email: {
            type: String,
            required: [true, "Please add an email"],
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                "Please add a valid email",
            ],
        },
        subject: {
            type: String,
            required: [true, "Please add a subject"],
            trim: true,
            maxLength: [100, "Subject cannot be more than 100 characters"],
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium",
        },
        message: {
            type: String,
            required: [true, "Please add a message"],
            maxLength: [1000, "Message cannot be more than 1000 characters"],
        },
        status: {
            type: String,
            enum: ["pending", "in-progress", "resolved"],
            default: "pending",
        },
        reply: {
            type: String,
        },
        repliedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
        collection: "contacts",
    }
);

const Contact = mongoose.model("Contact", contactSchema, "contacts");

export default Contact;
