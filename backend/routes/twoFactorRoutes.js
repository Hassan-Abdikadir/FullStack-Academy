import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { setup2FA, verifyAndEnable2FA, disable2FA } from '../controllers/twoFactorController.js';

const router = express.Router();

router.use(protect);

router.post('/setup', setup2FA);
router.post('/verify', verifyAndEnable2FA);
router.post('/disable', disable2FA);

export default router;
