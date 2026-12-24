import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        userEmail: {
            type: String,
            default: 'System/Guest',
        },
        action: {
            type: String,
            required: true, // e.g. "USER_LOGIN", "COURSE_DELETE", "ROLE_CHANGE"
        },
        entity: {
            type: String, // e.g. "User", "Course", "Payment"
            required: true,
        },
        entityId: {
            type: String,
            default: null,
        },
        details: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        ip: {
            type: String,
            default: 'Unknown IP',
        },
        userAgent: {
            type: String,
            default: 'Unknown Agent',
        },
        status: {
            type: String,
            enum: ['SUCCESS', 'FAILED', 'WARNING'],
            default: 'SUCCESS',
        },
    },
    {
        timestamps: true,
        collection: 'audit_logs',
    }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ user: 1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;
