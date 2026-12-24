import express from "express";
import { getDeletedItems, restoreItem, permanentlyDeleteItem, getDeletedCounts } from "../controllers/recycleBinController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/counts", protect, getDeletedCounts);
router.get("/", protect, getDeletedItems);
router.put("/restore", protect, restoreItem);
router.delete("/:type/:id", protect, permanentlyDeleteItem);

export default router;
