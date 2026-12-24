import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User", // FK to student
            required: true,
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course", // FK to course
            required: true,
        },
        certificateUrl: {
            type: String,
            default: null, // PDF or Image URL of the certificate
        },
        issuedAt: {
            type: Date,
            default: Date.now,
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
        timestamps: false, // issuedAt handles the date tracking
        collection: "certificates",
    }
);

const Certificate = mongoose.model("Certificate", certificateSchema, "certificates");

export default Certificate;
