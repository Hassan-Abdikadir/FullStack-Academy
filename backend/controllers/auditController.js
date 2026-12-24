import AuditLog from '../models/AuditLog.js';

// @desc    Get all audit logs (Admin only)
// @route   GET /api/admin/audit-logs
// @access  Private/Admin
export const getAuditLogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const actionFilter = req.query.action;
        const statusFilter = req.query.status;

        const query = {};
        if (actionFilter) query.action = actionFilter;
        if (statusFilter) query.status = statusFilter;

        const [logs, total] = await Promise.all([
            AuditLog.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('user', 'fullName email role avatar'),
            AuditLog.countDocuments(query),
        ]);

        res.status(200).json({
            success: true,
            data: logs,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Error fetching audit logs:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve audit logs' });
    }
};

// @desc    Clear or truncate old audit logs older than 90 days (Admin only)
// @route   DELETE /api/admin/audit-logs/clean
// @access  Private/Admin
export const cleanOldAuditLogs = async (req, res) => {
    try {
        const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        const result = await AuditLog.deleteMany({ createdAt: { $lt: ninetyDaysAgo } });

        res.status(200).json({
            success: true,
            message: `Successfully purged ${result.deletedCount} old audit log entries`,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to clean old audit logs' });
    }
};
