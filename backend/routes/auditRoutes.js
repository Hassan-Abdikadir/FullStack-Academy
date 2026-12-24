import express from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { getAuditLogs, cleanOldAuditLogs } from '../controllers/auditController.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', getAuditLogs);
router.delete('/clean', cleanOldAuditLogs);

export default router;
