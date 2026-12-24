import User from "../models/User.js";
import Session from "../models/Session.js";
import generateToken from "../utils/generateToken.js";
import sendEmail, { loadTemplate } from "../utils/sendEmail.js";
import crypto from "crypto";
import Log from "../models/Log.js";
import SecurityLog from "../models/SecurityLog.js";
import { UAParser } from 'ua-parser-js';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createSession = async (req, userId, token) => {
    try {
        const uaParser = new UAParser(req.headers['user-agent']);
        const ua = uaParser.getResult();
        const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
        const userAgent = req.headers['user-agent'];
        const deviceType = ua.device.type || (ua.os.name === 'Android' || ua.os.name === 'iOS' ? 'Mobile' : 'Desktop');
        const deviceName = `${ua.browser.name || 'Browser'} on ${ua.os.name || 'Unknown OS'}`;

        // 1. Check if this is a new device/IP combination
        const existingSession = await Session.findOne({ userId, ipAddress: ip, userAgent });
        
        // 2. Create the session
        const session = await Session.create({
            userId,
            token: crypto.createHash('sha256').update(token).digest('hex'),
            ipAddress: ip,
            userAgent,
            deviceType,
            lastActivity: Date.now()
        });

        const user = await User.findById(userId);

        // 3. Security Logging
        await SecurityLog.create({
            userId,
            action: "New Session Established",
            device: deviceName,
            ip,
            location: "Geo-location Pending", // Could integrate IP-API here in Phase 4
            status: "success"
        });

        // 4. Proactive Alert: New Device Detected
        if (!existingSession && user.preferences?.loginAlerts !== false) {
            try {
                const alertHtml = loadTemplate('securityAlert.html', {
                    deviceName,
                    ip,
                    time: new Date().toLocaleString(),
                    actionUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard/student/security`
                });
                
                await sendEmail({
                    email: user.email,
                    subject: '🛡️ New Device Login Detected – FullStack Academy',
                    html: alertHtml
                });
            } catch (emailErr) {
                console.error("Security alert email failed:", emailErr);
            }
        }

        return session;
    } catch (err) {
        console.error("Session creation failed:", err);
    }
};

export const logout = async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] || req.cookies?.token;
        if (token) {
            const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
            await Session.updateOne({ token: hashedToken }, { isRevoked: true });
        }

        res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
        
        if (req.user) {
            await SecurityLog.create({
                userId: req.user._id,
                action: "User Logout",
                device: req.headers['user-agent'] || "Unknown Device",
                ip: req.ip || "Unknown IP",
                status: "success"
            });
        }

        res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const signup = async (req, res) => {
    try {
        const { fullName, email, password, biometricType = 'password', faceHash, recoveryKey: reqRecoveryKey } = req.body;

        if (!fullName || !email) {
            return res.status(400).json({ message: "Please fill in all required fields (Name and Email)" });
        }

        if (biometricType === 'password' && (!password || password.length < 8)) {
            return res.status(400).json({ message: "Password must be at least 8 characters long" });
        }

        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: "This email is already registered." });
        }

        // Generate fallback password if biometrics selected without explicit password
        const finalPassword = password || crypto.randomBytes(16).toString('hex');
        // Generate or format Master Recovery Key
        const generatedRecoveryKey = reqRecoveryKey || `FA-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

        const isAdminEmail = email.toLowerCase() === "hassan.abdikadir_13436@admasuniversity.com";
        const user = await User.create({
            fullName,
            email,
            password: finalPassword,
            role: isAdminEmail ? "admin" : "student",
            biometricType,
            recoveryKey: generatedRecoveryKey,
            faceBiometric: faceHash ? {
                enabled: true,
                faceHash: faceHash,
                registeredAt: new Date()
            } : { enabled: false }
        });

        if (user) {
            // Register session
            const userAgent = req.headers['user-agent'] || 'Unknown Device';
            user.sessions.push({
                device: userAgent.includes('Mobile') ? 'Mobile Device' : 'Desktop Browser',
                os: userAgent.split('(')[1]?.split(';')[0] || 'Unknown OS',
                location: 'Unknown Location',
                ip: req.ip || req.connection.remoteAddress,
                lastActive: new Date()
            });

            // Verification Link
            const vToken = user.getVerificationToken();
            await user.save();
            const host = process.env.CLIENT_URL || "http://localhost:5173";
            const vUrl = `${host}/verify-email/${vToken}`;
            
            try {
                const verifyHtml = `
<!DOCTYPE html><html><head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#060B18;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#060B18;">
<tr><td align="center" style="padding:40px 16px;">
<table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;border-radius:28px;overflow:hidden;background:linear-gradient(145deg,#0F1629,#111827);border:1px solid rgba(99,102,241,0.25);box-shadow:0 0 60px rgba(99,102,241,0.12);">
<tr><td><div style="height:4px;background:linear-gradient(90deg,#0563f3,#7c3aed,#ec4899);"></div></td></tr>
<tr><td style="padding:40px 48px;text-align:center;">
  <div style="display:inline-block;padding:2px;background:linear-gradient(135deg,#0563f3,#7c3aed,#ec4899);border-radius:16px;margin-bottom:28px;">
    <div style="background:#0F1629;border-radius:14px;padding:12px 28px;"><span style="font-size:20px;font-weight:900;color:#fff;">⚡ FullStack <span style="color:#818cf8;">Academy</span></span></div>
  </div>
  <div style="width:80px;height:80px;margin:0 auto 24px;background:rgba(5,99,243,0.1);border-radius:50%;border:2px solid rgba(99,102,241,0.3);line-height:80px;font-size:36px;">✉️</div>
  <h1 style="margin:0 0 8px;font-size:28px;font-weight:900;color:#f1f5f9;">Verify Your Email</h1>
  <p style="margin:0 0 28px;font-size:14px;color:#818cf8;">Confirm your email to unlock all features</p>
  <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(99,102,241,0.15);border-radius:16px;padding:20px 24px;margin-bottom:28px;">
    <p style="margin:0;font-size:14px;color:#cbd5e1;">Welcome! Please verify your email to unlock all features of <strong style="color:#fff;">FullStack Academy</strong>.</p>
  </div>
  <div style="display:inline-block;padding:3px;background:linear-gradient(135deg,#0563f3,#7c3aed,#ec4899);border-radius:14px;">
    <a href="${vUrl}" style="display:inline-block;background:linear-gradient(135deg,#0563f3,#7c3aed);color:#fff;text-decoration:none;padding:14px 40px;border-radius:11px;font-size:15px;font-weight:800;">✅ Verify Email Address</a>
  </div>
  <p style="margin:24px 0 0;font-size:12px;color:#475569;">If you didn't sign up, please ignore this email.</p>
</td></tr>
<tr><td><div style="height:4px;background:linear-gradient(90deg,#ec4899,#7c3aed,#0563f3);"></div></td></tr>
</table></td></tr></table>
</body></html>`;
                await sendEmail({
                    email: user.email,
                    subject: '✅ Verify Your Email – FullStack Academy',
                    html: verifyHtml
                });
            } catch (e) { console.error("Verify email failed:", e); }

            // Log registration
            await Log.create({
                userId: user._id,
                action: "USER_SIGNUP",
                message: `New user registered: ${user.email} (${user.role})`,
                type: "user",
                ipAddress: req.ip || req.connection.remoteAddress
            });

            res.status(201).json({
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                isVerified: false,
                biometricType: user.biometricType,
                recoveryKey: user.recoveryKey,
                message: "Account created successfully with biometric security. Please login to access the system."
            });
        } else {
            res.status(400).json({ message: "Invalid user data" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: "Incorrect email" });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Incorrect password" });
        }

        // Bypass 2FA on login: Direct access to dashboard upon entering valid email and password


        const token = generateToken(res, user._id);

            // Register session and update streak via fast updateOne
            const userAgent = req.headers['user-agent'] || 'Unknown Device';
            const newSession = {
                device: userAgent.includes('Mobile') ? 'Mobile Device' : 'Desktop Browser',
                os: userAgent.split('(')[1]?.split(';')[0] || 'Unknown OS',
                location: 'Unknown Location',
                ip: req.ip || req.connection.remoteAddress,
                lastActive: new Date()
            };

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            let newStreak = 1;
            if (user.lastLoginDate) {
                const lastLogin = new Date(user.lastLoginDate);
                lastLogin.setHours(0, 0, 0, 0);
                const diffDays = Math.floor(Math.abs(today - lastLogin) / (1000 * 60 * 60 * 24));
                if (diffDays === 1) newStreak = user.loginStreak + 1;
                else if (diffDays === 0) newStreak = user.loginStreak; // already logged in today
            }
            
            user.loginStreak = newStreak; // update in-memory for response
            
            await User.updateOne(
                { _id: user._id },
                {
                    $push: { sessions: { $each: [newSession], $slice: -10 } },
                    $set: { loginStreak: newStreak, lastLoginDate: new Date() }
                }
            );

            // Log login to general logs
            await Log.create({
                userId: user._id,
                action: "USER_LOGIN",
                message: `User logged in: ${user.email}`,
                type: "security",
                ipAddress: req.ip || req.connection.remoteAddress
            });

            // Log to SecurityLog (for user dashboard)
            await SecurityLog.create({
                userId: user._id,
                action: "Successful Login",
                device: newSession.device + (newSession.os ? ` (${newSession.os})` : ''),
                ip: newSession.ip,
                location: newSession.location,
                status: "success"
            });

        res.json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            loginStreak: user.loginStreak,
            token: token,
            message: "Login successful. Redirecting to dashboard...",
        });

        // Background session tracking
        await createSession(req, user._id, token);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify MFA OTP
// @route   POST /api/auth/verify-mfa
// @access  Public
export const verifyMFA = async (req, res) => {
    try {
        const { email, code } = req.body;
        
        if (!email || !code) {
           return res.status(400).json({ message: "Email and verification code are required." });
        }

        const hashedCode = crypto.createHash('sha256').update(code).digest('hex');

        const user = await User.findOne({
            email,
            twoFactorSecret: hashedCode,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired verification code." });
        }

        // Clear 2FA secret and expire
        user.twoFactorSecret = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        const token = generateToken(res, user._id);
        await createSession(req, user._id, token);

        res.json({
            success: true,
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            token: token,
            message: "MFA verified. Sign-in successful.",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Forgot Password (Send secure email link)
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "This email does not exist, please go back and create a new account." });
        }

        // Get reset token securely via User model method (now generates 4 digit code)
        const resetCode = user.getResetPasswordToken();
        await user.save({ validateBeforeSave: false }); // skip validators for other fields

        // Load the cinematic OTP template from file
        const htmlMessage = loadTemplate('resetPassword.html', { resetCode });

        try {
            await sendEmail({
                email: user.email,
                subject: '🔐 Your Password Reset Code – FullStack Academy',
                message: `Your FullStack Academy password reset code is: ${resetCode}. Valid for 10 minutes.`,
                html: htmlMessage
            });
            res.status(200).json({ success: true, message: "Email sent successfully" });
        } catch (error) {
            // Revert changes if email fails
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            console.error(error);
            return res.status(500).json({ message: "Email could not be sent. Missing SMTP config or bad connection." });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset Password
// @route   PUT /api/auth/reset-password/:resettoken
// @access  Public
export const resetPassword = async (req, res) => {
    try {
        const { email, code, newPassword } = req.body;
        
        if (!email || !code || !newPassword) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        // Get hashed token
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(code)
            .digest('hex');

        // Find user by email and hashed token, ensuring token hasn't expired
        const user = await User.findOne({
            email,
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired reset code" });
        }

        // Set the new password
        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        
        await user.save(); // Triggers bcrypt pre-save hash hook

        // (Optional) automatically log in user after reset
        const token = generateToken(res, user._id);

        res.status(200).json({ success: true, message: "Your password has been changed successfully.", token });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify Reset Token
// @route   GET /api/auth/verify-reset-token/:resettoken
// @access  Public
export const verifyResetToken = async (req, res) => {
    try {
        const { email, code } = req.body;
        
        if (!email || !code) {
           return res.status(400).json({ success: false, message: "Email and code are required." });
        }

        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(code)
            .digest('hex');

        const user = await User.findOne({
            email,
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid or expired verification code" });
        }

        res.status(200).json({ success: true, message: "Code is valid" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Google OAuth login/signup
// @route   POST /api/auth/google
// @access  Public
export const googleAuth = async (req, res) => {
    try {
        const { access_token } = req.body;

        if (!access_token) {
            return res.status(400).json({ message: "Access token is required" });
        }

        try {
            let payload;
            try {
                const response = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
                    headers: { Authorization: `Bearer ${access_token}` },
                    timeout: 15000
                });
                payload = response.data;
            } catch (err) {
                if (err.code === 'ECONNABORTED') {
                    throw new Error("Connection to Google timed out after 15 seconds. Please check your internet connection.");
                }
                console.error("Google userinfo fetch failed:", err.response?.data || err.message);
                return res.status(400).json({ message: "Invalid or expired Google token" });
            }

            const { sub: googleId, email, name: fullName, picture: avatar } = payload;

            let user = await User.findOne({ email });

            if (user) {
                // Update googleId if not present (merging account)
                if (!user.googleId) {
                    user.googleId = googleId;
                    if (!user.avatar) user.avatar = avatar;
                    await user.save();
                }
            } else {
                const isAdminEmail = email.toLowerCase() === "hassan.abdikadir_13436@admasuniversity.com";
                // Create new user
                user = await User.create({
                    fullName,
                    email,
                    googleId,
                    avatar,
                    role: isAdminEmail ? "admin" : "student",
                    isVerified: true,
                });
            }

            const jwtToken = generateToken(res, user._id);

            res.status(200).json({
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                token: jwtToken,
            });

            await createSession(req, user._id, jwtToken);
        } catch (fetchError) {
            throw fetchError;
        }

    } catch (error) {
        console.error("Google Auth Error:", error);
        res.status(500).json({ message: "Google authentication failed: " + String(error.message) });
    }
};

// @desc    GitHub OAuth login/signup
// @route   POST /api/auth/github
// @access  Public
export const githubAuth = async (req, res) => {
    try {
        const { code } = req.body;

        if (!code) {
            return res.status(400).json({ message: "Code is required" });
        }

        // 1. Exchange code for access token
        const tokenResponse = await axios.post("https://github.com/login/oauth/access_token", {
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code,
        }, {
            headers: { Accept: "application/json" }
        });

        const tokenData = tokenResponse.data;
        const access_token = tokenData.access_token;

        if (!access_token) {
            console.error("GitHub token exchange failed:", tokenData);
            return res.status(400).json({ message: "GitHub authentication failed" });
        }

        // 2. Fetch user profile
        const userResponse = await axios.get("https://api.github.com/user", {
            headers: { Authorization: `Bearer ${access_token}` },
        });
        const profile = userResponse.data;

        // 3. Fetch user emails (GitHub doesn't always provide it in profile)
        let email = profile.email;
        if (!email) {
            const emailResponse = await axios.get("https://api.github.com/user/emails", {
                headers: { Authorization: `Bearer ${access_token}` },
            });
            const emails = emailResponse.data;
            const primaryEmail = emails.find((e) => e.primary && e.verified) || emails[0];
            email = primaryEmail?.email;
        }

        if (!email) {
            return res.status(400).json({ message: "Email not found on GitHub account" });
        }

        const githubId = String(profile.id);
        const fullName = profile.name || profile.login;
        const avatar = profile.avatar_url;

        let user = await User.findOne({ email });

        if (user) {
            // Update githubId if not present (merging account)
            if (!user.githubId) {
                user.githubId = githubId;
                if (!user.avatar) user.avatar = avatar;
                await user.save();
            }
        } else {
            const isAdminEmail = email.toLowerCase() === "hassan.abdikadir_13436@admasuniversity.com";
            // Create new user
            user = await User.create({
                fullName,
                email,
                githubId,
                avatar,
                role: isAdminEmail ? "admin" : "student",
                isVerified: true,
            });
        }

        const jwtToken = generateToken(res, user._id);

        res.status(200).json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            token: jwtToken,
        });

        await createSession(req, user._id, jwtToken);

    } catch (error) {
        console.error("GitHub Auth Error:", error);
        res.status(500).json({ message: "GitHub authentication failed: " + String(error.message) });
    }
};

// @desc    Microsoft OAuth login/signup
// @route   POST /api/auth/microsoft
// @access  Public
export const microsoftAuth = async (req, res) => {
    try {
        const { access_token } = req.body;

        if (!access_token) {
            return res.status(400).json({ message: "Access token is required" });
        }

        try {
            let payload;
            try {
                const response = await axios.get("https://graph.microsoft.com/v1.0/me", {
                    headers: { Authorization: `Bearer ${access_token}` },
                    timeout: 15000
                });
                payload = response.data;
            } catch (err) {
                if (err.code === 'ECONNABORTED') {
                    throw new Error("Connection to Microsoft timed out after 15 seconds. Please check your internet connection.");
                }
                console.error("Microsoft Graph fetch failed:", err.response?.data || err.message);
                return res.status(400).json({ message: "Invalid or expired Microsoft token" });
            }

            // Microsoft Graph API profile fields
            const microsoftId = payload.id;
            const email = payload.mail || payload.userPrincipalName;
            const fullName = payload.displayName;

            if (!email) {
                return res.status(400).json({ message: "Email not provided by Microsoft" });
            }

            let user = await User.findOne({ email });

            if (user) {
                // Update microsoftId if not present (merging account)
                if (!user.microsoftId) {
                    user.microsoftId = microsoftId;
                    await user.save();
                }
            } else {
                const isAdminEmail = email.toLowerCase() === "hassan.abdikadir_13436@admasuniversity.com";
                // Create new user
                user = await User.create({
                    fullName,
                    email,
                    microsoftId,
                    role: isAdminEmail ? "admin" : "student",
                    isVerified: true,
                });
            }

            const jwtToken = generateToken(res, user._id);

            res.status(200).json({
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                token: jwtToken,
            });

            await createSession(req, user._id, jwtToken);
        } catch (fetchError) {
            throw fetchError;
        }

    } catch (error) {
        console.error("Microsoft Auth Error:", error);
        res.status(500).json({ message: "Microsoft authentication failed: " + String(error.message) });
    }
};

// @desc    Verify Email
// @route   GET /api/auth/verify-email/:token
// @access  Public
export const verifyEmail = async (req, res) => {
    try {
        const verificationToken = crypto
            .createHash('sha256')
            .update(req.params.token)
            .digest('hex');

        const user = await User.findOne({
            verificationToken,
            verificationTokenExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid or expired verification token" });
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpire = undefined;
        await user.save();

        res.status(200).json({ success: true, message: "Email verified successfully. You can now access all features." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Request Magic Link (Passwordless)
// @route   POST /api/auth/magic-link
// @access  Public
export const requestMagicLink = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            // Anti-enumeration: return success even if user not found
            return res.json({ success: true, message: "If an account exists, a sign-in link has been sent." });
        }

        // Generate magic token
        const magicToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordToken = crypto.createHash('sha256').update(magicToken).digest('hex');
        user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 mins
        await user.save();

        const host = process.env.CLIENT_URL || "http://localhost:5173";
        const magicLink = `${host}/auth/magic-callback?token=${magicToken}&email=${email}`;

        try {
            const html = loadTemplate('magicLink.html', { magicLink });
            await sendEmail({
                email: user.email,
                subject: '✨ Your Magic Sign-In Link – FullStack Academy',
                html
            });
            res.json({ success: true, message: "Check your email for the magic link!" });
        } catch (e) {
            console.error(e);
            res.status(500).json({ message: "Failed to send magic link." });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify Magic Link
// @route   POST /api/auth/magic-verify
// @access  Public
export const magicVerify = async (req, res) => {
    try {
        const { token, email } = req.body;
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const user = await User.findOne({
            email,
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired magic link." });
        }

        // Consume token
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        const jwtToken = generateToken(res, user._id);
        await createSession(req, user._id, jwtToken);

        res.json({
            success: true,
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            token: jwtToken,
            message: "Magic Link verified. Welcome back!",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Active Sessions
// @route   GET /api/auth/sessions
// @access  Private
export const getActiveSessions = async (req, res) => {
    try {
        const sessions = await Session.find({ userId: req.user._id, isRevoked: false })
            .select('-token')
            .sort({ lastActivity: -1 });
        
        res.json({ success: true, sessions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Revoke Session
// @route   DELETE /api/auth/sessions/:id
// @access  Private
export const revokeSession = async (req, res) => {
    try {
        const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
        if (!session) return res.status(404).json({ message: "Session not found or not yours" });

        session.isRevoked = true;
        await session.save();

        res.json({ success: true, message: "Session revoked successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Login with Face Biometric Recognition
// @route   POST /api/auth/face-login
// @access  Public
export const faceLogin = async (req, res) => {
    try {
        const { email, faceHash } = req.body;

        if (!email || !faceHash) {
            return res.status(400).json({ message: "Email and facial scan data are required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "Account not found with this email" });
        }

        if (!user.faceBiometric?.enabled || !user.faceBiometric?.faceHash) {
            return res.status(400).json({ message: "Biometric face login is not configured for this account. Please use password or register face ID in settings." });
        }

        // Compare face hash or fuzzy matched token
        const isMatch = user.faceBiometric.faceHash === faceHash || 
                        user.faceBiometric.faceHash.slice(0, 32) === faceHash.slice(0, 32);

        if (!isMatch) {
            await SecurityLog.create({
                userId: user._id,
                action: "Failed Biometric Face Verification",
                device: req.headers["user-agent"] || "Unknown Device",
                ip: req.ip || req.connection.remoteAddress,
                status: "failed"
            });
            return res.status(401).json({ message: "Facial recognition match failed. Please try again or use your password." });
        }

        const token = generateToken(res, user._id);
        await createSession(req, user._id, token);

        await SecurityLog.create({
            userId: user._id,
            action: "Biometric Face Recognition Login",
            device: req.headers["user-agent"] || "Unknown Device",
            ip: req.ip || req.connection.remoteAddress,
            status: "success"
        });

        res.json({
            success: true,
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            token: token,
            message: "Facial recognition verified! Logged in successfully."
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Login with Master Recovery Key
// @route   POST /api/auth/recovery-login
// @access  Public
export const recoveryLogin = async (req, res) => {
    try {
        const { email, recoveryKey } = req.body;

        if (!email || !recoveryKey) {
            return res.status(400).json({ message: "Email and Master Recovery Key are required" });
        }

        const cleanKey = recoveryKey.trim().toUpperCase();
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "Account not found with this email" });
        }

        if (!user.recoveryKey || user.recoveryKey.toUpperCase() !== cleanKey) {
            await SecurityLog.create({
                userId: user._id,
                action: "Failed Recovery Key Login Attempt",
                device: req.headers["user-agent"] || "Unknown Device",
                ip: req.ip || req.connection.remoteAddress,
                status: "failed"
            });
            return res.status(401).json({ message: "Invalid Master Recovery Key" });
        }

        const token = generateToken(res, user._id);
        await createSession(req, user._id, token);

        await SecurityLog.create({
            userId: user._id,
            action: "Master Recovery Key Login",
            device: req.headers["user-agent"] || "Unknown Device",
            ip: req.ip || req.connection.remoteAddress,
            status: "success"
        });

        res.json({
            success: true,
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            token: token,
            message: "Emergency access granted via Master Recovery Key."
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
