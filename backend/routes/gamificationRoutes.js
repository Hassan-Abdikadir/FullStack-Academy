import express from "express";
import { getLeaderboard, getMyXP, recordActivity } from "../controllers/gamificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/leaderboard", protect, getLeaderboard);
router.get("/xp", protect, getMyXP);
router.post("/activity", protect, recordActivity);

export default router;
