import mongoose from "mongoose";

const payoutSchema = new mongoose.Schema(
    {
        instructorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 1,
        },
        method: {
            type: String,
            enum: ["paypal", "bank_transfer", "payoneer"],
            required: true,
        },
        status: {
            type: String,
            enum: ["pending", "processed", "rejected"],
            default: "pending",
        },
        notes: {
            type: String,
        },
    },
    { timestamps: true }
);

const Payout = mongoose.model("Payout", payoutSchema);
export default Payout;
