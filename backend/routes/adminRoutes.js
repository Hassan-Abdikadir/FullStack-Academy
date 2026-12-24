import express from "express";
import { getStats, getGlobalStats, getAllUsers, updateUser, deleteUser, getAllAdminCourses,
    getAllPayments,
    getAllReviews,
    getAllCertificates,
    replyToTicket,
    broadcastNotification,
    getBroadcasts,
    updateAdminCourse,
    deleteAdminCourse,
    getTelemetry,
} from "../controllers/adminController.js";
import { getSettings, updateSettings } from "../controllers/settingController.js";
import { getLogs } from "../controllers/logController.js";
import { generateReportCSV } from "../controllers/reportController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/global-stats", getGlobalStats);
router.get("/telemetry",   protect, adminOnly, getTelemetry);
router.get("/stats",       protect, adminOnly, getStats);
router.get("/users",       protect, adminOnly, getAllUsers);
router.get("/courses",     protect, adminOnly, getAllAdminCourses);
router.put("/courses/:id", protect, adminOnly, updateAdminCourse);
router.delete("/courses/:id", protect, adminOnly, deleteAdminCourse);
router.get("/payments",    protect, adminOnly, getAllPayments);
router.get("/reviews",     protect, adminOnly, getAllReviews);
router.get("/certificates",protect, adminOnly, getAllCertificates);

router.get("/settings",    protect, adminOnly, getSettings);
router.put("/settings",    protect, adminOnly, updateSettings);
router.get("/logs",        protect, adminOnly, getLogs);
router.get("/reports/csv", protect, adminOnly, generateReportCSV);
router.get("/notifications/broadcasts", protect, adminOnly, getBroadcasts);
router.post("/notifications/broadcast", protect, adminOnly, broadcastNotification);

router.post("/tickets/:id/reply", protect, adminOnly, replyToTicket);

router.put("/users/:id",   protect, adminOnly, updateUser);
router.delete("/users/:id", protect, adminOnly, deleteUser);

export default router;
