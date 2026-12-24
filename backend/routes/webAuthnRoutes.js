import express from 'express';
import { 
    getRegistrationOptions, 
    verifyRegistration, 
    getLoginOptions, 
    verifyLogin 
} from '../controllers/webAuthnController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Registration (Requires being logged in)
router.get('/registration-options', protect, getRegistrationOptions);
router.post('/verify-registration', protect, verifyRegistration);

// Login (Public)
router.post('/login-options', getLoginOptions);
router.post('/verify-login', verifyLogin);

export default router;
