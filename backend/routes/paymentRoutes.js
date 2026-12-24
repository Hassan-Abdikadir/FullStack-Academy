import express from "express";
import { 
    createCheckoutSession, 
    processDirectCheckout,
    stripeWebhook, 
    requestPayout, 
    getMyPayouts, 
    getAllPayouts, 
    updatePayoutStatus,
    getInstructorEarnings
} from "../controllers/paymentController.js";
import { protect, adminOnly, instructorOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Payments
router.post("/create-checkout-session", protect, createCheckoutSession);
router.post("/direct-checkout", protect, processDirectCheckout);

// Earnings (Instructor specific)
router.get("/instructor/earnings", protect, instructorOnly, getInstructorEarnings);

// Payouts (Instructor specific)
router.post("/payouts", protect, instructorOnly, requestPayout);
router.get("/payouts/my", protect, instructorOnly, getMyPayouts);

// Payouts (Admin overview)
router.get("/admin/payouts", protect, adminOnly, getAllPayouts);
router.put("/admin/payouts/:id", protect, adminOnly, updatePayoutStatus);

export default router;
