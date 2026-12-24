import express from "express";
import {
    createQuiz,
    getQuizzesByCourse,
    getQuizById,
    updateQuiz,
    deleteQuiz,
} from "../controllers/quizController.js";
import { protect, instructorOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/course/:courseId", protect, getQuizzesByCourse);
router.get("/:id", protect, getQuizById);
router.post("/", protect, instructorOrAdmin, createQuiz);
router.put("/:id", protect, instructorOrAdmin, updateQuiz);
router.delete("/:id", protect, instructorOrAdmin, deleteQuiz);

export default router;
