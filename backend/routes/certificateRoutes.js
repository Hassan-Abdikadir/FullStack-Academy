import express from "express";
import {
    issueCertificate,
    getMyCertificates,
    getAllCertificates,
    getCertificateById,
    downloadCertificate,
} from "../controllers/certificateController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/verify/:id", getCertificateById); // Public verify endpoint
router.get("/my", protect, getMyCertificates);
router.get("/", protect, adminOnly, getAllCertificates);
router.get("/:id", protect, getCertificateById);
router.get("/:id/download", protect, downloadCertificate);
router.post("/", protect, adminOnly, issueCertificate);

export default router;
