import express from "express";
import {
    submitQuiz,
    getMyScores,
    getScoresByQuiz,
    getScoreById,
} from "../controllers/scoreController.js";
import { protect, instructorOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/my", protect, getMyScores);
router.get("/quiz/:quizId", protect, instructorOrAdmin, getScoresByQuiz);
router.get("/:id", protect, getScoreById);
router.post("/", protect, submitQuiz);

export default router;
