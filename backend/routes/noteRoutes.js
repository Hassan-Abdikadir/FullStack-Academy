import express from "express";
import { getMyNotes, createNote, updateNote, deleteNote } from "../controllers/noteController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getMyNotes)
    .post(createNote);

router.route("/:id")
    .put(updateNote)
    .delete(deleteNote);

export default router;
