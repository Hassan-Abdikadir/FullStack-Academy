import express from "express";
import { seedCourses } from "../controllers/seedController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// POST /api/seed/courses
router.post("/courses", protect, adminOnly, seedCourses);

export default router;
