import express from "express";
import {
    createAssignment,
    getAssignmentsByCourse,
    getAssignmentById,
    updateAssignment,
    deleteAssignment,
} from "../controllers/assignmentController.js";
import { protect, instructorOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/course/:courseId", protect, getAssignmentsByCourse);
router.get("/:id", protect, getAssignmentById);
router.post("/", protect, instructorOrAdmin, createAssignment);
router.put("/:id", protect, instructorOrAdmin, updateAssignment);
router.delete("/:id", protect, instructorOrAdmin, deleteAssignment);

export default router;
