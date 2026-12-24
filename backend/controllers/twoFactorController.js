import User from '../models/User.js';
import { generateBase32Secret, generateQRCodeDataUrl, verifyTOTP } from '../utils/totp.js';
import { logAudit } from '../utils/auditLogger.js';

// @desc    Generate 2FA Secret & QR Code
// @route   POST /api/auth/2fa/setup
// @access  Private
export const setup2FA = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        // Generate temporary secret if not already active
        const secret = generateBase32Secret(20);
        const qrCodeUrl = await generateQRCodeDataUrl(user.email, secret, 'FullStack Academy');

        // Store temp secret on user until verified
        user.twoFactorSecret = secret;
        await user.save();

        res.status(200).json({
            success: true,
            secret,
            qrCodeUrl,
            message: 'Scan the QR code with your authenticator app (Google Authenticator / Authy)',
        });
    } catch (error) {
        console.error('2FA Setup Error:', error);
        res.status(500).json({ success: false, message: 'Failed to generate 2FA setup' });
    }
};

// @desc    Verify and Enable 2FA
// @route   POST /api/auth/2fa/verify
// @access  Private
export const verifyAndEnable2FA = async (req, res) => {
    try {
        const { code } = req.body;
        if (!code) return res.status(400).json({ success: false, message: 'Verification code is required' });

        const user = await User.findById(req.user._id);
        if (!user.twoFactorSecret) {
            return res.status(400).json({ success: false, message: 'Please initiate 2FA setup first' });
        }

        const isValid = verifyTOTP(user.twoFactorSecret, code);
        if (!isValid) {
            await logAudit(req, {
                action: '2FA_VERIFICATION_FAILED',
                entity: 'User',
                entityId: user._id,
                status: 'FAILED',
            });
            return res.status(400).json({ success: false, message: 'Invalid 6-digit authenticator code' });
        }

        user.twoFactorEnabled = true;
        await user.save();

        await logAudit(req, {
            action: '2FA_ENABLED',
            entity: 'User',
            entityId: user._id,
            status: 'SUCCESS',
            details: { email: user.email },
        });

        res.status(200).json({
            success: true,
            message: 'Two-Factor Authentication successfully enabled!',
        });
    } catch (error) {
        res.status(500).json({ success: false, message: '2FA verification failed' });
    }
};

// @desc    Disable 2FA
// @route   POST /api/auth/2fa/disable
// @access  Private
export const disable2FA = async (req, res) => {
    try {
        const { code } = req.body;
        const user = await User.findById(req.user._id);

        if (!user.twoFactorEnabled) {
            return res.status(400).json({ success: false, message: '2FA is not currently enabled' });
        }

        const isValid = verifyTOTP(user.twoFactorSecret, code);
        if (!isValid) {
            return res.status(400).json({ success: false, message: 'Invalid 6-digit code' });
        }

        user.twoFactorEnabled = false;
        user.twoFactorSecret = null;
        await user.save();

        await logAudit(req, {
            action: '2FA_DISABLED',
            entity: 'User',
            entityId: user._id,
            status: 'SUCCESS',
        });

        res.status(200).json({
            success: true,
            message: 'Two-Factor Authentication has been disabled',
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to disable 2FA' });
    }
};
