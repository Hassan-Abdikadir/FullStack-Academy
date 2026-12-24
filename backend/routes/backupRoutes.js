import express from 'express';
import {
    getBackupStats,
    createBackup,
    inspectBackup,
    restoreBackup,
    updateBackupSettings
} from '../controllers/backupController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply protect & adminOnly middleware to all backup routes
router.use(protect, adminOnly);

router.get('/stats', getBackupStats);
router.post('/export', createBackup);
router.post('/inspect', inspectBackup);
router.post('/restore', restoreBackup);
router.put('/settings', updateBackupSettings);

export default router;
