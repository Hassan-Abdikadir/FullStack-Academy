import Notification from "../models/Notification.js";

// @desc    Create a notification (System / Admin use)
// @route   POST /api/notifications
// @access  Private (Admin)
export const createNotification = async (req, res) => {
    try {
        const { userId, title, message, type, relatedId } = req.body;

        const notification = await Notification.create({
            userId,
            title,
            message,
            type: type || "system",
            relatedId: relatedId || null,
        });

        if (req.io) {
            req.io.to(`user_${userId}`).emit("new_notification", notification);
        }

        res.status(201).json({ success: true, data: notification });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Broadcast system announcement to target users (Admin use)
// @route   POST /api/notifications/broadcast
// @access  Private (Admin)
export const sendBroadcast = async (req, res) => {
    try {
        const { targetAudience, channel, title, message } = req.body;
        
        let query = {};
        if (targetAudience === 'students') {
            query.role = 'student';
        } else if (targetAudience === 'instructors') {
            query.role = 'instructor';
        }

        const User = (await import('../models/User.js')).default;
        const targetUsers = await User.find(query).select('_id');

        if (targetUsers.length > 0) {
            const notificationsToCreate = targetUsers.map(user => ({
                userId: user._id,
                title: title || 'System Announcement',
                message,
                type: 'system'
            }));
            const createdNotifications = await Notification.insertMany(notificationsToCreate);

            if (req.io) {
                createdNotifications.forEach(notif => {
                    req.io.to(`user_${notif.userId}`).emit("new_notification", notif);
                });
            }
        }

        res.status(200).json({ 
            success: true, 
            message: `Broadcast successfully dispatched to ${targetUsers.length} user(s)!` 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all notifications for the logged-in user
// @route   GET /api/notifications/my
// @access  Private
export const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ userId: req.user._id }).sort({
            createdAt: -1,
        });

        res.status(200).json({ success: true, count: notifications.length, data: notifications });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        if (notification.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        notification.isRead = true;
        await notification.save();

        res.status(200).json({ success: true, data: notification });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
export const markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });

        res.status(200).json({ success: true, message: "All notifications marked as read" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private
export const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: "Notification not found" });
        }

        if (notification.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Notification.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: "Notification deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get count of unread notifications
// @route   GET /api/notifications/unread-count
// @access  Private
export const getUnreadCount = async (req, res) => {
    try {
        const count = await Notification.countDocuments({ userId: req.user._id, isRead: false });

        res.status(200).json({ success: true, unreadCount: count });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
