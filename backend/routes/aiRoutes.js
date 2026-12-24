import express from "express";
import { 
    generateDescription, 
    draftSupportReply,
    generateWeeklyStudyPlan,
    explainQuizQuestion,
    generateCourseSyllabus,
    generateSubmissionFeedback,
    generateStrategicReport,
    analyzeCode,
    evaluateMockInterview
} from "../controllers/aiController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/generate-description", authorize("instructor", "admin"), generateDescription);
router.post("/draft-support-reply", authorize("admin"), draftSupportReply);

// Student AI Routes
router.post("/weekly-study-plan", authorize("student"), generateWeeklyStudyPlan);
router.post("/quiz-explain", authorize("student"), explainQuizQuestion);
router.post("/analyze-code", authorize("student", "instructor", "admin"), analyzeCode);
router.post("/mock-interview-evaluate", authorize("student"), evaluateMockInterview);

// Instructor AI Routes
router.post("/generate-syllabus", authorize("instructor"), generateCourseSyllabus);
router.post("/grading-feedback", authorize("instructor"), generateSubmissionFeedback);

// Admin AI Routes
router.post("/strategic-report", authorize("admin"), generateStrategicReport);

export default router;
