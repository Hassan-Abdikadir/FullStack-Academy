import express from "express";
import { submitApplication, getMyApplicationStatus, getAllApplications, reviewApplication } from "../controllers/applicationController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/submit", protect, submitApplication);
router.get("/my-status", protect, getMyApplicationStatus);
router.get("/admin/all", protect, adminOnly, getAllApplications);
router.put("/admin/:id/review", protect, adminOnly, reviewApplication);

export default router;
