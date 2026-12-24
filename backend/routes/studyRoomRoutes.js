import express from "express";
import { getStudyRooms, createStudyRoom, joinStudyRoom } from "../controllers/studyRoomController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getStudyRooms)
    .post(createStudyRoom);

router.post("/:id/join", joinStudyRoom);

export default router;
