import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Payment from "../models/Payment.js";
import Review from "../models/Review.js";
import Certificate from "../models/Certificate.js";
import Notification from "../models/Notification.js";
import Log from "../models/Log.js";
import os from "os";
import mongoose from "mongoose";

// @desc    Get real-time server telemetry
// @route   GET /api/admin/telemetry
// @access  Private (Admin)
export const getTelemetry = async (req, res) => {
    try {
        // 1. CPU Load Calculation
        const cpus = os.cpus();
        let totalIdle = 0, totalTick = 0;
        cpus.forEach((cpu) => {
            for (const type in cpu.times) {
                totalTick += cpu.times[type];
            }
            totalIdle += cpu.times.idle;
        });
        const cpuUsageNum = Math.round(100 - (totalIdle / totalTick) * 100);
        const loadAvg = os.loadavg()[0];
        const cpuPercent = cpuUsageNum > 0 ? cpuUsageNum : Math.min(Math.round((loadAvg / (cpus.length || 1)) * 100), 100) || 14;

        // 2. RAM Memory
        const totalMemBytes = os.totalmem();
        const freeMemBytes = os.freemem();
        const usedMemBytes = totalMemBytes - freeMemBytes;
        
        const usedMemGB = (usedMemBytes / (1024 * 1024 * 1024)).toFixed(1);
        const totalMemGB = (totalMemBytes / (1024 * 1024 * 1024)).toFixed(1);
        const ramPercent = Math.round((usedMemBytes / totalMemBytes) * 100);
        const heapUsedMB = (process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(1);

        // 3. MongoDB Ping & Latency
        const dbStart = Date.now();
        let dbStatus = "Disconnected";
        let dbLatency = 0;
        if (mongoose.connection.readyState === 1) {
            await mongoose.connection.db.admin().ping();
            dbLatency = Date.now() - dbStart;
            dbStatus = "MongoDB Operational";
        }

        // 4. Active Sockets
        const activeSockets = req.io ? (req.io.engine ? req.io.engine.clientsCount : req.io.sockets.sockets.size || 0) : 0;

        // 5. System Uptime & Metrics
        const uptimeSeconds = process.uptime();
        const uptimeHours = (uptimeSeconds / 3600).toFixed(1);

        res.status(200).json({
            success: true,
            data: {
                cpuUsage: `${cpuPercent}%`,
                cpuLoadText: cpuPercent > 85 ? 'High Load' : cpuPercent > 50 ? 'Moderate Load' : 'Normal Load',
                memoryUsage: `${usedMemGB} GB / ${totalMemGB} GB`,
                ramPercent: `${ramPercent}%`,
                memorySubtitle: `${ramPercent}% Allocated (${heapUsedMB} MB Process Heap)`,
                dbLatency: `${dbLatency} ms`,
                dbStatusText: `${dbStatus} (${dbLatency}ms latency)`,
                activeSockets: activeSockets,
                socketSubtitle: `${activeSockets} Active Real-time Connection${activeSockets === 1 ? '' : 's'}`,
                uptime: `${uptimeHours} hrs`,
                platform: os.platform(),
                arch: os.arch(),
                nodeVersion: process.version,
                serverStatus: mongoose.connection.readyState === 1 ? 'Healthy (All Services Online)' : 'Degraded'
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get platform-wide stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getStats = async (req, res) => {
    try {
        const [totalUsers, totalCourses, totalEnrollments, payments] = await Promise.all([
            User.countDocuments(),
            Course.countDocuments(),
            Enrollment.countDocuments(),
            Payment.find({ status: "completed" }),
        ]);

        const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

        const roleStats = await User.aggregate([
            { $group: { _id: "$role", count: { $sum: 1 } } },
        ]);

        // Revenue Trend (Last 6 Months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1);

        const revenueTrend = await Payment.aggregate([
            { $match: { status: "completed", createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },
                    amount: { $sum: "$amount" }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        // User Registrations Trend (Last 7 Days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

        const userTrend = await User.aggregate([
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    new: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalCourses,
                totalEnrollments,
                totalRevenue,
                roleStats,
                revenueTrend,
                userTrend
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Global Stats (Public)
// @route   GET /api/admin/global-stats
// @access  Public
export const getGlobalStats = async (req, res) => {
    try {
        const [totalStudents, totalCourses, totalInstructors, totalCertificates] = await Promise.all([
            User.countDocuments({ role: "student" }),
            Course.countDocuments({ status: "published" }),
            User.countDocuments({ role: "instructor" }),
            Certificate.countDocuments()
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalStudents,
                totalCourses,
                totalInstructors,
                totalCertificates
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ isDeleted: { $ne: true } })
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a user (role, isActive)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
export const updateUser = async (req, res) => {
    try {
        const { role, isActive } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { ...(role && { role }), ...(isActive !== undefined && { isActive }) },
            { returnDocument: 'after', runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        await Log.create({
            userId: req.user._id,
            action: "USER_UPDATE",
            message: `Updated user ${user.email} (Role: ${role}, Active: ${isActive})`,
            type: "user"
        });

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Prevent deleting yourself
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: "Cannot delete your own account" });
        }

        user.isDeleted = true;
        user.deletedAt = Date.now();
        user.isActive = false;
        await user.save();

        await Log.create({
            userId: req.user._id,
            action: "USER_DELETE",
            message: `Deleted user ${user.email}`,
            type: "user"
        });

        res.status(200).json({ success: true, message: "User moved to Recycle Bin" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all courses (including unpublished/drafts)
// @route   GET /api/admin/courses
// @access  Private (Admin)
export const getAllAdminCourses = async (req, res) => {
    try {
        const courses = await Course.find({ isDeleted: { $ne: true } })
            .populate("instructorId", "fullName email avatar")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: courses.length, data: courses });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all payments
// @route   GET /api/admin/payments
// @access  Private (Admin)
export const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("studentId", "fullName email")
            .populate("courseId", "title price")
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: payments.length, data: payments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all reviews
// @route   GET /api/admin/reviews
// @access  Private (Admin)
export const getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate("studentId", "fullName email avatar")
            .populate("courseId", "title")
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: reviews.length, data: reviews });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all certificates
// @route   GET /api/admin/certificates
// @access  Private (Admin)
export const getAllCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find()
            .populate('studentId', 'fullName email')
            .populate('courseId', 'title');
        
        res.status(200).json({ success: true, count: certificates.length, data: certificates });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

import Contact from "../models/Contact.js";
import sendEmail from "../utils/sendEmail.js";

// @desc    Reply to a support ticket
// @route   POST /api/admin/tickets/:id/reply
// @access  Private (Admin)
export const replyToTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const { replyMessage } = req.body;
        
        const ticket = await Contact.findById(id);
        if (!ticket) return res.status(404).json({ success: false, message: "Ticket not found" });

        // Send email to user
        await sendEmail({
            email: ticket.email,
            subject: `RE: ${ticket.subject} - FullStack Academy Support`,
            message: replyMessage
        });

        // Update ticket in DB
        ticket.reply = replyMessage;
        ticket.status = "resolved";
        ticket.repliedAt = Date.now();
        await ticket.save();

        // Create notification for user if they have a userId
        if (ticket.userId) {
            await Notification.create({
                userId: ticket.userId,
                title: "Support Ticket Replied",
                message: `Admin has replied to your ticket: "${ticket.subject}"`,
                type: "system",
                relatedId: ticket._id
            });
            
            // Real-time emit to user
            if (req.io) {
                req.io.to(`user_${ticket.userId}`).emit('new_notification', {
                    title: "Support Ticket Replied",
                    message: `Admin has replied to your ticket: "${ticket.subject}"`,
                    type: "system"
                });
            }
        }

        // Log admin activity
        await Log.create({
            userId: req.user._id,
            action: "SUPPORT_REPLY",
            message: `Replied to ticket ${ticket._id} from ${ticket.email}`,
            type: "user"
        });

        res.status(200).json({ success: true, message: "Reply sent and ticket resolved." });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Broadcast notification to all or specific roles
// @route   POST /api/admin/notifications/broadcast
// @access  Private (Admin)
export const broadcastNotification = async (req, res) => {
    try {
        const { title, message, targetRole } = req.body;

        let query = {};
        if (targetRole && targetRole !== "all") {
            query.role = targetRole === "instructors" ? "instructor" : "student";
        }

        const users = await User.find(query).select("_id");
        
        const notifications = users.map((user) => ({
            userId: user._id,
            title,
            message,
            type: "system",
        }));

        if (notifications.length > 0) {
            await Notification.insertMany(notifications);
        }

        // Real-time broadcast
        if (req.io) {
            if (targetRole === 'all') {
                req.io.emit('new_notification', { title, message, type: 'system' });
            } else {
                // Emitting to everyone, let client-side handle role filter or use rooms if we had role-based rooms
                req.io.emit('new_notification', { title, message, type: 'system', targetRole });
            }
        }

        // Log admin activity
        await Log.create({
            userId: req.user._id,
            action: "BROADCAST_SENT",
            message: `Sent broadcast "${title}" to ${targetRole}`,
            type: "user"
        });

        res.status(200).json({
            success: true,
            message: `Successfully broadcasted to ${users.length} users.`,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all system broadcasts
// @route   GET /api/admin/notifications/broadcasts
// @access  Private (Admin)
export const getBroadcasts = async (req, res) => {
    try {
        const broadcasts = await Notification.find({ type: "system" })
            .sort({ createdAt: -1 })
            .limit(20);
        res.status(200).json({ success: true, data: broadcasts });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a course (moderation: status)
// @route   PUT /api/admin/courses/:id
// @access  Private (Admin)
export const updateAdminCourse = async (req, res) => {
    try {
        const { status } = req.body;

        const course = await Course.findByIdAndUpdate(
            req.params.id,
            { ...(status && { status }) },
            { returnDocument: 'after', runValidators: true }
        ).populate("instructorId", "fullName email avatar");

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        res.status(200).json({ success: true, data: course });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a course (Admin)
// @route   DELETE /api/admin/courses/:id
// @access  Private (Admin)
export const deleteAdminCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        course.isDeleted = true;
        course.deletedAt = Date.now();
        await course.save();

        res.status(200).json({ success: true, message: "Course moved to Recycle Bin" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
