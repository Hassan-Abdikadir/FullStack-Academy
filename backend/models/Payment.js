import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        currency: {
            type: String,
            default: "USD",
        },
        status: {
            type: String,
            enum: ["pending", "completed", "failed", "refunded"],
            default: "pending",
        },
        paymentMethod: {
            type: String,
            enum: ["card", "paypal", "stripe", "manual"],
            default: "card",
        },
        transactionId: {
            type: String,
            default: null, // External payment gateway transaction ID
            unique: true,
            sparse: true,
        },
        paidAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        collection: "payments",
    }
);

const Payment = mongoose.model("Payment", paymentSchema, "payments");

export default Payment;
