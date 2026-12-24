import express from "express";
import { updateUserProfile, getUserProfile, updatePreferences, deleteAccount, changePassword, getSecurityData, toggle2FA, revokeSession, revokeAllSessions, getStudentDashboardStats, getInstructorDashboardStats, becomeInstructor, getWishlist, addToWishlist, removeFromWishlist } from "../controllers/userController.js";
import { getMyGoals, addGoal, updateGoal, deleteGoal } from "../controllers/goalController.js";
import { protect, instructorOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, updateUserProfile);
router.put("/preferences", protect, updatePreferences);
router.put("/password", protect, changePassword);
router.get("/security", protect, getSecurityData);
router.put("/2fa", protect, toggle2FA);
router.delete("/sessions/all", protect, revokeAllSessions);
router.delete("/sessions/:sessionId", protect, revokeSession);
router.delete("/account", protect, deleteAccount);

// Wishlist
router.get("/wishlist", protect, getWishlist);
router.post("/wishlist/:courseId", protect, addToWishlist);
router.delete("/wishlist/:courseId", protect, removeFromWishlist);

// Goals
router.get("/goals", protect, getMyGoals);
router.post("/goals", protect, addGoal);
router.put("/goals/:id", protect, updateGoal);
router.delete("/goals/:id", protect, deleteGoal);

router.get("/dashboard-stats", protect, getStudentDashboardStats);
router.get("/instructor-stats", protect, instructorOrAdmin, getInstructorDashboardStats);
router.post("/become-instructor", protect, becomeInstructor);

export default router;
