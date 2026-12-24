import express from "express";
import {
    createLesson,
    getLessonsByCourse,
    getLessonById,
    updateLesson,
    deleteLesson,
} from "../controllers/lessonController.js";
import { protect, instructorOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/course/:courseId", getLessonsByCourse);
router.get("/:id", protect, getLessonById);
router.post("/", protect, instructorOrAdmin, createLesson);
router.put("/:id", protect, instructorOrAdmin, updateLesson);
router.delete("/:id", protect, instructorOrAdmin, deleteLesson);

export default router;
