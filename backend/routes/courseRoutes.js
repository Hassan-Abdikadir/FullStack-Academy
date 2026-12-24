import express from "express";
import {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
    getInstructorCourses,
} from "../controllers/courseController.js";
import { protect, instructorOrAdmin, adminOnly } from "../middleware/authMiddleware.js";
import sectionRoutes from "./sectionRoutes.js";

const router = express.Router();

// Re-route into other resource routers
router.use("/:courseId/sections", sectionRoutes);

router.get("/", getAllCourses);
router.get("/my-courses", protect, getInstructorCourses);
router.get("/:id", getCourseById);
router.post("/", protect, instructorOrAdmin, createCourse);
router.put("/:id", protect, instructorOrAdmin, updateCourse);
router.delete("/:id", protect, adminOnly, deleteCourse);

export default router;
