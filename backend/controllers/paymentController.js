import stripe from "stripe";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Payment from "../models/Payment.js";
import Payout from "../models/Payout.js";
import User from "../models/User.js";
import { logAudit } from "../utils/auditLogger.js";

const stripeClient = stripe(process.env.STRIPE_SECRET_KEY);

// @desc    Create a Stripe Checkout Session
// @route   POST /api/payments/create-checkout-session
// @access  Private (Student)
export const createCheckoutSession = async (req, res) => {
    try {
        const { courseId } = req.body;
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Check if already enrolled
        const existing = await Enrollment.findOne({ studentId: req.user._id, courseId });
        if (existing) {
            return res.status(400).json({ message: "You are already enrolled in this course" });
        }

        const session = await stripeClient.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        product_data: {
                            name: course.title,
                            description: course.description,
                        },
                        unit_amount: Math.round(course.price * 100), // Stripe uses cents
                    },
                    quantity: 1,
                },
            ],
            mode: "payment",
            success_url: `${process.env.CLIENT_URL}/dashboard/student/my-courses?success=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL}/courses/${courseId}?canceled=true`,
            customer_email: req.user.email,
            metadata: {
                courseId: courseId.toString(),
                studentId: req.user._id.toString(),
            },
        });

        res.status(200).json({ url: session.url });
    } catch (error) {
        console.error("Stripe Session Error:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Process Direct Payment (EVC Plus, Zaad, Sahal, Instant Card)
// @route   POST /api/payments/direct-checkout
// @access  Private (Student)
export const processDirectCheckout = async (req, res) => {
    try {
        const { courseId, paymentMethod = 'evc_plus', phoneNumber = '' } = req.body;
        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }

        // Check if student is already enrolled
        const existing = await Enrollment.findOne({ studentId: req.user._id, courseId });
        if (existing) {
            return res.status(400).json({ success: false, message: "You are already enrolled in this course" });
        }

        const amount = course.price || 0;
        const transactionId = `TXN-${paymentMethod.toUpperCase()}-${Date.now()}`;

        // 1. Create Enrollment
        const enrollment = await Enrollment.create({
            studentId: req.user._id,
            courseId,
            status: "enrolled",
            progressPercentage: 0
        });

        // 2. Create Payment Record
        const payment = await Payment.create({
            studentId: req.user._id,
            courseId,
            amount,
            currency: "USD",
            status: "completed",
            transactionId,
            paymentMethod,
            notes: phoneNumber ? `Paid via ${paymentMethod} (${phoneNumber})` : `Paid via ${paymentMethod}`
        });

        // 3. Credit Instructor (70% revenue share)
        if (course.instructorId && amount > 0) {
            const instructorShare = amount * 0.7;
            await User.findByIdAndUpdate(course.instructorId, {
                $inc: {
                    totalEarnings: instructorShare,
                    availableBalance: instructorShare
                }
            });
        }

        // 4. Log Audit Event
        await logAudit(req, {
            action: 'PAYMENT_COMPLETED',
            entity: 'Payment',
            entityId: payment._id,
            status: 'SUCCESS',
            details: {
                courseTitle: course.title,
                amount,
                paymentMethod,
                transactionId
            }
        });

        res.status(200).json({
            success: true,
            message: "Payment processed successfully! Course access granted.",
            data: {
                enrollment,
                payment,
                transactionId
            }
        });
    } catch (error) {
        console.error("Direct Payment Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Stripe Webhook to handle successful payments
// @route   POST /api/payments/webhook
// @access  Public
export const stripeWebhook = async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    try {
        event = stripeClient.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const { courseId, studentId } = session.metadata;

        // 1. Create Enrollment
        await Enrollment.create({
            studentId,
            courseId,
            status: "enrolled",
            progressPercentage: 0
        });

        // 2. Create Payment Record
        const amount = session.amount_total / 100;
        await Payment.create({
            studentId,
            courseId,
            amount,
            currency: session.currency,
            status: "completed",
            transactionId: session.id,
            paymentMethod: "stripe"
        });

        // 3. Credit Instructor (70% share)
        const course = await Course.findById(courseId);
        if (course && course.instructorId) {
            const instructorShare = amount * 0.7; // 70% split
            await User.findByIdAndUpdate(course.instructorId, {
                $inc: {
                    totalEarnings: instructorShare,
                    availableBalance: instructorShare
                }
            });
        }
    }

    res.json({ received: true });
};

// @desc    Get instructor financial stats
// @route   GET /api/payments/instructor/earnings
// @access  Private (Instructor)
export const getInstructorEarnings = async (req, res) => {
    try {
        const instructor = await User.findById(req.user._id);

        res.status(200).json({
            success: true,
            data: {
                availableBalance: instructor.availableBalance || 0,
                totalEarnings: instructor.totalEarnings || 0,
                pendingClearance: instructor.pendingClearance || 0,
                totalWithdrawn: instructor.totalWithdrawn || 0,
                currency: "USD"
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Request a payout
// @route   POST /api/payments/payouts
// @access  Private (Instructor)
export const requestPayout = async (req, res) => {
    try {
        const { amount, method, notes } = req.body;
        const instructor = await User.findById(req.user._id);

        if (!amount || !method) {
            return res.status(400).json({ message: "Amount and payout method are required." });
        }

        if (instructor.availableBalance < amount) {
            return res.status(400).json({ 
                message: `Insufficient balance. Your available balance is $${instructor.availableBalance.toFixed(2)}` 
            });
        }

        // Deduct from balance immediately to "lock" the funds
        instructor.availableBalance -= amount;
        await instructor.save();

        const payout = await Payout.create({
            instructorId: req.user._id,
            amount,
            method,
            notes,
            status: "pending"
        });

        res.status(201).json({ success: true, data: payout });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in instructor's payouts
// @route   GET /api/payments/payouts/my
// @access  Private (Instructor)
export const getMyPayouts = async (req, res) => {
    try {
        const payouts = await Payout.find({ instructorId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: payouts.length, data: payouts });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all payouts (Admin visible)
// @route   GET /api/admin/payments/payouts
// @access  Private (Admin)
export const getAllPayouts = async (req, res) => {
    try {
        const payouts = await Payout.find()
            .populate("instructorId", "fullName email")
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: payouts.length, data: payouts });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update payout status
// @route   PUT /api/admin/payments/payouts/:id
// @access  Private (Admin)
export const updatePayoutStatus = async (req, res) => {
    try {
        const { status } = req.body;
        
        const payout = await Payout.findById(req.params.id);

        if (!payout) {
            return res.status(404).json({ message: "Payout request not found" });
        }

        // If rejected, refund the money to availableBalance
        if (status === "rejected" && payout.status === "pending") {
            await User.findByIdAndUpdate(payout.instructorId, {
                $inc: { availableBalance: payout.amount }
            });
        }

        // If completed, move to withdrawn total
        if (status === "completed" && payout.status === "pending") {
            await User.findByIdAndUpdate(payout.instructorId, {
                $inc: { totalWithdrawn: payout.amount }
            });
        }

        payout.status = status;
        await payout.save();

        const populatedPayout = await Payout.findById(req.params.id).populate("instructorId", "fullName email");

        res.status(200).json({ success: true, data: populatedPayout });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
