import express from "express";
import {
    enrollInCourse,
    getMyEnrollments,
    getCourseEnrollments,
    updateProgress,
    getEnrollmentById,
} from "../controllers/enrollmentController.js";
import { protect, instructorOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my", protect, getMyEnrollments);
router.get("/course/:courseId", protect, instructorOrAdmin, getCourseEnrollments);
router.get("/:id", protect, getEnrollmentById);
router.post("/", protect, enrollInCourse);
router.put("/progress", protect, updateProgress);

export default router;
