import Log from "../models/Log.js";

// @desc    Get system logs
// @route   GET /api/admin/logs
// @access  Private (Admin)
export const getLogs = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        
        const logs = await Log.find()
            .populate("userId", "fullName email")
            .sort({ createdAt: -1 })
            .limit(limit);

        res.status(200).json({ success: true, count: logs.length, data: logs });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a system log (usually called internally by other controllers, but can be an endpoint)
// @route   POST /api/admin/logs
// @access  Private (Internal/Admin)
export const createLog = async (req, res) => {
    try {
        const { action, message, type } = req.body;
        
        const log = await Log.create({
            userId: req.user ? req.user._id : null,
            action,
            message,
            type,
            ipAddress: req.ip
        });

        res.status(201).json({ success: true, data: log });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
