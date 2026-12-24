import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Session from "../models/Session.js";
import crypto from "crypto";
import { config } from "../config/config.js";

// Protect routes - verify JWT token
export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) {
        return res.status(401).json({ message: "Not authorized, no token" });
    }

    try {
        const decoded = jwt.verify(token, config.JWT_SECRET);
        req.user = await User.findById(decoded.id).select("-password");

        if (!req.user) {
            return res.status(401).json({ message: "User no longer exists" });
        }

        // Verify session is active (not revoked)
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        const session = await Session.findOne({ token: hashedToken, isRevoked: false });
        
        if (!session) {
            return res.status(401).json({ message: "Session expired or revoked" });
        }

        // Update last activity
        session.lastActivity = Date.now();
        await session.save();

        next();
    } catch (error) {
        return res.status(401).json({ message: "Not authorized, token failed" });
    }
};

// Admin only access
export const adminOnly = (req, res, next) => {
    if (req.user && req.user.role && req.user.role.toLowerCase() === "admin") {
        next();
    } else {
        console.error(`Admin Access Denied. User Role: ${req.user?.role}`);
        res.status(403).json({ message: "Access denied: Admins only" });
    }
};

// Instructor only access
export const instructorOnly = (req, res, next) => {
    if (req.user && req.user.role && req.user.role.toLowerCase() === "instructor") {
        next();
    } else {
        console.error(`Instructor Access Denied. User Role: ${req.user?.role}`);
        res.status(403).json({ message: "Access denied: Instructors only" });
    }
};

// Instructor and Admin access
export const instructorOrAdmin = (req, res, next) => {
    if (req.user && req.user.role && (req.user.role.toLowerCase() === "instructor" || req.user.role.toLowerCase() === "admin")) {
        next();
    } else {
        console.error(`Instructor/Admin Access Denied. User Role: ${req.user?.role}`);
        res.status(403).json({ message: "Access denied: Instructors or Admins only" });
    }
};

// Authorize roles
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `User role ${req?.user?.role || 'unknown'} is not authorized to access this route`
            });
        }
        next();
    };
};
