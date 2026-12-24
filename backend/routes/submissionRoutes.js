import express from "express";
import { 
    submitAssignment,
    getAssignmentSubmissions,
    getStudentSubmissions,
    gradeSubmission,
    getSubmissionById
} from "../controllers/submissionController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes are protected
router.use(protect);

// Student routes
router.post("/", submitAssignment);
router.get("/my-submissions/:courseId", getStudentSubmissions);
router.get("/:id", getSubmissionById);

// Instructor / Admin routes
router.get("/assignment/:assignmentId", getAssignmentSubmissions);
router.put("/:id/grade", gradeSubmission);

export default router;
