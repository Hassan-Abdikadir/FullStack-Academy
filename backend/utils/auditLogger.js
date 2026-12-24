import AuditLog from '../models/AuditLog.js';

/**
 * Utility function to log security & system activity
 */
export const logAudit = async (req, { action, entity, entityId = null, details = {}, status = 'SUCCESS', userId = null, userEmail = null }) => {
    try {
        const ip = req?.headers?.['x-forwarded-for']?.split(',')[0] || req?.socket?.remoteAddress || req?.ip || 'Unknown IP';
        const userAgent = req?.headers?.['user-agent'] || 'Unknown Agent';

        const finalUserId = userId || req?.user?._id || null;
        const finalUserEmail = userEmail || req?.user?.email || 'System/Guest';

        await AuditLog.create({
            user: finalUserId,
            userEmail: finalUserEmail,
            action,
            entity,
            entityId: entityId ? String(entityId) : null,
            details,
            ip,
            userAgent,
            status,
        });
    } catch (err) {
        console.error('Audit Log Creation Failed:', err.message);
    }
};
