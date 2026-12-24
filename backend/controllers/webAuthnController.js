import {
    generateRegistrationOptions,
    verifyRegistrationResponse,
    generateAuthenticationOptions,
    verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import User from '../models/User.js';
import SecurityLog from '../models/SecurityLog.js';
import jwt from 'jsonwebtoken';

// Relying Party Identity
const rpName = 'FullStack Academy';
const rpID = process.env.NODE_ENV === 'production' ? process.env.DOMAIN : 'localhost';
const origin = process.env.CLIENT_URL || 'http://localhost:3000';

// @desc    Generate registration options
// @route   GET /api/webauthn/registration-options
// @access  Private
export const getRegistrationOptions = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        const options = await generateRegistrationOptions({
            rpName,
            rpID,
            userID: new TextEncoder().encode(user._id.toString()),
            userName: user.email,
            // Don't allow users to re-register existing authenticators
            excludeCredentials: user.webAuthnCredentials.map((cred) => ({
                id: cred.credentialID,
                type: 'public-key',
            })),
            authenticatorSelection: {
                residentKey: 'preferred',
                userVerification: 'preferred',
                authenticatorAttachment: 'platform', // Force biometric/platform authenticators
            },
        });

        // Store challenge for verification
        user.currentWebAuthnChallenge = options.challenge;
        await user.save();

        res.json(options);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify registration response
// @route   POST /api/webauthn/verify-registration
// @access  Private
export const verifyRegistration = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const { body } = req;

        const expectedChallenge = user.currentWebAuthnChallenge;

        let verification;
        try {
            verification = await verifyRegistrationResponse({
                response: body,
                expectedChallenge,
                expectedOrigin: origin,
                expectedRPID: rpID,
            });
        } catch (error) {
            console.error(error);
            return res.status(400).json({ message: error.message });
        }

        const { verified, registrationInfo } = verification;

        if (verified && registrationInfo) {
            const { credentialPublicKey, credentialID, counter } = registrationInfo;

            // Add new credential to user
            user.webAuthnCredentials.push({
                credentialID: Buffer.from(credentialID),
                publicKey: Buffer.from(credentialPublicKey),
                counter,
                transports: body.response.transports,
            });

            // Clear challenge and enable 2FA if not already
            user.currentWebAuthnChallenge = null;
            user.twoFactorEnabled = true;

            await user.save();

            // Log security event
            await SecurityLog.create({
                userId: user._id,
                action: "Biometric Fingerprint Registered",
                device: req.headers["user-agent"] || "Unknown Device",
                ip: req.ip || req.connection.remoteAddress,
                location: "Unknown Location",
                status: "success"
            });

            res.json({ verified: true });
        } else {
            res.status(400).json({ verified: false, message: 'Verification failed' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Generate login options
// @route   POST /api/webauthn/login-options
// @access  Public
export const getLoginOptions = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user || user.webAuthnCredentials.length === 0) {
            return res.status(404).json({ message: 'No biometric credentials found for this user' });
        }

        const options = await generateAuthenticationOptions({
            rpID,
            allowCredentials: user.webAuthnCredentials.map((cred) => ({
                id: cred.credentialID,
                type: 'public-key',
                transports: cred.transports,
            })),
            userVerification: 'preferred',
        });

        // Store challenge for verification
        user.currentWebAuthnChallenge = options.challenge;
        await user.save();

        res.json(options);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify login response
// @route   POST /api/webauthn/verify-login
// @access  Public
export const verifyLogin = async (req, res) => {
    try {
        const { email, body } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const expectedChallenge = user.currentWebAuthnChallenge;
        const dbCredential = user.webAuthnCredentials.find(
            (cred) => cred.credentialID.toString('base64') === body.id || cred.credentialID.toString('base64url') === body.id
        );

        if (!dbCredential) {
            return res.status(400).json({ message: 'Credential not recognized' });
        }

        let verification;
        try {
            verification = await verifyAuthenticationResponse({
                response: body,
                expectedChallenge,
                expectedOrigin: origin,
                expectedRPID: rpID,
                authenticator: {
                    credentialID: dbCredential.credentialID,
                    credentialPublicKey: dbCredential.publicKey,
                    counter: dbCredential.counter,
                },
            });
        } catch (error) {
            console.error(error);
            return res.status(400).json({ message: error.message });
        }

        const { verified, authenticationInfo } = verification;

        if (verified) {
            // Update counter
            dbCredential.counter = authenticationInfo.newCounter;
            user.currentWebAuthnChallenge = null;
            await user.save();

            // Generate JWT
            const token = jwt.sign(
                { id: user._id, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '30d' }
            );

            // Log security event
            await SecurityLog.create({
                userId: user._id,
                action: "Biometric Login Successful",
                device: req.headers["user-agent"] || "Unknown Device",
                ip: req.ip || req.connection.remoteAddress,
                location: "Unknown Location",
                status: "success"
            });

            res.json({
                success: true,
                token,
                user: {
                    _id: user._id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role,
                    avatar: user.avatar,
                }
            });
        } else {
            res.status(400).json({ verified: false, message: 'Biometric verification failed' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
