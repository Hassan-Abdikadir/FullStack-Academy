import express from "express";
import {
    getAllBlogs,
    getFeaturedBlogs,
    getPopularBlogs,
    getBlogBySlug,
    incrementViews,
    likeBlog,
} from "../controllers/blogController.js";

const router = express.Router();

router.get("/", getAllBlogs);
router.get("/featured", getFeaturedBlogs);
router.get("/popular", getPopularBlogs);
router.get("/:slug", getBlogBySlug);
router.patch("/:id/view", incrementViews);
router.patch("/:id/like", likeBlog);

export default router;
