import express from "express";
import { submitContact, getContacts } from "../controllers/contactController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route to submit a form
router.post("/", submitContact);

// Admin route to view all forms (optional for now, but good to have)
router.get("/", protect, adminOnly, getContacts);

export default router;
