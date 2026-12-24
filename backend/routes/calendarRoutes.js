import express from "express";
import { getMyCalendarEvents, createCalendarEvent, deleteCalendarEvent } from "../controllers/calendarController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/events")
    .get(getMyCalendarEvents)
    .post(createCalendarEvent);

router.delete("/events/:id", deleteCalendarEvent);

export default router;
