import mongoose from "mongoose";

const securityLogSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        action: { type: String, required: true },
        device: { type: String, default: "Unknown Device" },
        location: { type: String, default: "Unknown Location" },
        ip: { type: String },
        status: { type: String, enum: ["success", "warning", "danger"], default: "success" },
    },
    {
        timestamps: true,
        collection: "securityLogs",
    }
);

const SecurityLog = mongoose.model("SecurityLog", securityLogSchema);
export default SecurityLog;
