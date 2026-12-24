import express from "express";
import {
    createLiveSession,
    getMyLiveSessions,
    updateLiveSession,
    deleteLiveSession,
} from "../controllers/liveSessionController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("instructor", "admin"));

router.route("/").post(createLiveSession);
router.route("/my").get(getMyLiveSessions);
router.route("/:id")
    .put(updateLiveSession)
    .delete(deleteLiveSession);

export default router;
