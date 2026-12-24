import express from "express";
import { getInstructors } from "../controllers/instructorController.js";
import { getMyBookings, createBooking, updateBookingStatus } from "../controllers/mentorshipController.js";
import { getMyResources, createResource, deleteResource } from "../controllers/resourceController.js";
import { getQuestions, createQuestion, deleteQuestion } from "../controllers/questionBankController.js";
import { protect, instructorOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public instructors catalog
router.get("/", getInstructors);

// Mentorship / Office Hours
router.get("/office-hours", protect, instructorOrAdmin, getMyBookings);
router.post("/office-hours", protect, instructorOrAdmin, createBooking);
router.put("/office-hours/:id", protect, instructorOrAdmin, updateBookingStatus);

// Course Resources & Downloads
router.get("/resources", protect, instructorOrAdmin, getMyResources);
router.post("/resources", protect, instructorOrAdmin, createResource);
router.delete("/resources/:id", protect, instructorOrAdmin, deleteResource);

// Question Bank
router.get("/question-bank", protect, instructorOrAdmin, getQuestions);
router.post("/question-bank", protect, instructorOrAdmin, createQuestion);
router.delete("/question-bank/:id", protect, instructorOrAdmin, deleteQuestion);

export default router;
