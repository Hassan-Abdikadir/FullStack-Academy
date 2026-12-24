import express from "express";
import { 
    signup, 
    login, 
    forgotPassword, 
    resetPassword, 
    verifyResetToken, 
    googleAuth, 
    microsoftAuth, 
    githubAuth, 
    verifyEmail,
    verifyMFA,
    requestMagicLink,
    magicVerify,
    getActiveSessions,
    revokeSession,
    logout,
    faceLogin,
    recoveryLogin
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/face-login", faceLogin);
router.post("/recovery-login", recoveryLogin);
router.post("/logout", protect, logout);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyResetToken);
router.post("/verify-mfa", verifyMFA);
router.post("/magic-link", requestMagicLink);
router.post("/magic-verify", magicVerify);
router.get("/verify-email/:token", verifyEmail);
router.put("/reset-password", resetPassword);
router.post("/google", googleAuth);
router.post("/microsoft", microsoftAuth);
router.post("/github", githubAuth);

// Session Management
router.get("/sessions", protect, getActiveSessions);
router.delete("/sessions/:id", protect, revokeSession);

export default router;
