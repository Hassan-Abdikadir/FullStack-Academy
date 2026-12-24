import express from "express";
import {
    getCommentsByBlogId,
    addComment,
    replyComment,
} from "../controllers/commentController.js";

const router = express.Router();

router.get("/:blogId", getCommentsByBlogId);
router.post("/", addComment);
router.post("/:id/reply", replyComment);

export default router;
