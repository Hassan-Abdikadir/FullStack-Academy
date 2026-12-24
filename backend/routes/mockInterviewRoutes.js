import express from "express";
import { getMyMockInterviews, saveMockInterview } from "../controllers/mockInterviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getMyMockInterviews)
    .post(saveMockInterview);

export default router;
