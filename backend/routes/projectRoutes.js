import express from "express";
import { getMyProjects, createProject, deleteProject } from "../controllers/projectController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getMyProjects)
    .post(createProject);

router.delete("/:id", deleteProject);

export default router;
