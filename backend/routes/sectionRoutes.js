import express from "express";
import {
    getSections,
    addSection,
    deleteSection,
} from "../controllers/sectionController.js";
import { protect, instructorOrAdmin } from "../middleware/authMiddleware.js";

const router = express.Router({ mergeParams: true });

router.get("/", getSections);
router.post("/", protect, instructorOrAdmin, addSection);
router.delete("/:sectionId", protect, instructorOrAdmin, deleteSection);

export default router;
