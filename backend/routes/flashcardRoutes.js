import express from "express";
import { getMyFlashcards, createFlashcard, toggleMastered, deleteFlashcard } from "../controllers/flashcardController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getMyFlashcards)
    .post(createFlashcard);

router.put("/:id/master", toggleMastered);
router.delete("/:id", deleteFlashcard);

export default router;
