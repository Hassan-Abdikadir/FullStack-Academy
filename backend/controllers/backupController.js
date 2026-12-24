import mongoose from 'mongoose';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Section from '../models/Section.js';
import Lesson from '../models/Lesson.js';
import Quiz from '../models/Quiz.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Enrollment from '../models/Enrollment.js';
import Payment from '../models/Payment.js';
import Payout from '../models/Payout.js';
import Certificate from '../models/Certificate.js';
import Score from '../models/Score.js';
import Review from '../models/Review.js';
import Instructor from '../models/Instructor.js';
import InstructorApplication from '../models/InstructorApplication.js';
import LiveSession from '../models/LiveSession.js';
import Promotion from '../models/Promotion.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import Contact from '../models/Contact.js';
import Newsletter from '../models/Newsletter.js';
import Notification from '../models/Notification.js';
import Message from '../models/Message.js';
import Log from '../models/Log.js';
import SecurityLog from '../models/SecurityLog.js';
import Session from '../models/Session.js';
import Setting from '../models/Setting.js';

// Map of registered models
const MODEL_MAP = {
    User,
    Course,
    Section,
    Lesson,
    Quiz,
    Assignment,
    Submission,
    Enrollment,
    Payment,
    Payout,
    Certificate,
    Score,
    Review,
    Instructor,
    InstructorApplication,
    LiveSession,
    Promotion,
    Blog,
    Comment,
    Contact,
    Newsletter,
    Notification,
    Message,
    Log,
    SecurityLog,
    Session,
    Setting
};

// Group categories for UI organization
export const CATEGORY_MAP = {
    'Users & Roles': ['User', 'Instructor', 'InstructorApplication', 'Session'],
    'Academic & Courses': ['Course', 'Section', 'Lesson', 'Quiz', 'Assignment', 'Submission', 'Enrollment', 'Score'],
    'Financials': ['Payment', 'Payout', 'Promotion'],
    'Credentials': ['Certificate'],
    'Community & Content': ['Blog', 'Comment', 'Contact', 'Newsletter', 'Review', 'LiveSession', 'Message'],
    'System & Security': ['Setting', 'Notification', 'Log', 'SecurityLog']
};

/**
 * @desc    Get system backup statistics & configuration
 * @route   GET /api/admin/backup/stats
 * @access  Private/Admin
 */
export const getBackupStats = async (req, res) => {
    try {
        const stats = {};
        let totalDocs = 0;

        for (const [name, model] of Object.entries(MODEL_MAP)) {
            try {
                const count = await model.countDocuments();
                stats[name] = count;
                totalDocs += count;
            } catch (err) {
                stats[name] = 0;
            }
        }

        // Get or initialize system settings
        let settings = await Setting.findOne();
        if (!settings) {
            settings = await Setting.create({});
        }

        res.json({
            success: true,
            data: {
                totalCollections: Object.keys(MODEL_MAP).length,
                totalDocuments: totalDocs,
                collections: stats,
                categoryMap: CATEGORY_MAP,
                lastBackupDate: settings.lastBackupDate || null,
                autoBackupEnabled: settings.autoBackupEnabled !== false,
                backupFrequency: settings.backupFrequency || 'daily',
                backupRetentionDays: settings.backupRetentionDays || 30
            }
        });
    } catch (error) {
        console.error('Error fetching backup stats:', error);
        res.status(500).json({ success: false, message: 'Server error fetching backup stats', error: error.message });
    }
};

/**
 * @desc    Export full database backup as structured JSON
 * @route   POST /api/admin/backup/export
 * @access  Private/Admin
 */
export const createBackup = async (req, res) => {
    try {
        const { collections: targetCollections } = req.body || {};
        
        // If specific collections are provided, use them; otherwise export all
        const collectionsToExport = Array.isArray(targetCollections) && targetCollections.length > 0
            ? targetCollections.filter(name => MODEL_MAP[name])
            : Object.keys(MODEL_MAP);

        const exportedData = {};
        let totalExportedDocs = 0;

        for (const name of collectionsToExport) {
            const model = MODEL_MAP[name];
            if (model) {
                const docs = await model.find({}).lean();
                exportedData[name] = docs;
                totalExportedDocs += docs.length;
            }
        }

        // Update last backup date in settings
        await Setting.findOneAndUpdate({}, { lastBackupDate: new Date() }, { upsert: true });

        // Create log entry
        await Log.create({
            action: 'BACKUP_CREATED',
            message: `Admin ${req.user?.fullName || 'System'} created database backup (${totalExportedDocs} records across ${collectionsToExport.length} collections)`,
            type: 'system',
            userId: req.user?._id
        });

        const backupPayload = {
            metadata: {
                system: 'Digital Education System',
                version: '2.1.0',
                exportedAt: new Date().toISOString(),
                exportedBy: req.user?.email || 'admin',
                totalCollections: collectionsToExport.length,
                totalDocuments: totalExportedDocs,
                collectionsList: collectionsToExport
            },
            data: exportedData
        };

        res.json({
            success: true,
            message: 'Backup generated successfully',
            backup: backupPayload
        });
    } catch (error) {
        console.error('Error creating backup:', error);
        res.status(500).json({ success: false, message: 'Server error creating backup', error: error.message });
    }
};

/**
 * @desc    Inspect and validate a backup file payload before restoring
 * @route   POST /api/admin/backup/inspect
 * @access  Private/Admin
 */
export const inspectBackup = async (req, res) => {
    try {
        const { backup } = req.body;

        if (!backup || !backup.data || !backup.metadata) {
            return res.status(400).json({
                success: false,
                message: 'Invalid backup file structure. Missing metadata or data fields.'
            });
        }

        const collectionStats = {};
        let totalDocs = 0;
        const recognizedCollections = [];
        const unrecognizedCollections = [];

        for (const [colName, docs] of Object.entries(backup.data)) {
            const count = Array.isArray(docs) ? docs.length : 0;
            collectionStats[colName] = count;
            totalDocs += count;

            if (MODEL_MAP[colName]) {
                recognizedCollections.push(colName);
            } else {
                unrecognizedCollections.push(colName);
            }
        }

        res.json({
            success: true,
            inspection: {
                metadata: backup.metadata,
                totalDocuments: totalDocs,
                collectionStats,
                recognizedCollections,
                unrecognizedCollections,
                isValid: recognizedCollections.length > 0
            }
        });
    } catch (error) {
        console.error('Error inspecting backup:', error);
        res.status(500).json({ success: false, message: 'Failed to inspect backup file', error: error.message });
    }
};

/**
 * @desc    Restore database from uploaded backup payload
 * @route   POST /api/admin/backup/restore
 * @access  Private/Admin
 */
export const restoreBackup = async (req, res) => {
    try {
        const { backup, mode = 'merge', selectedCollections } = req.body;

        if (!backup || !backup.data) {
            return res.status(400).json({ success: false, message: 'No valid backup data provided.' });
        }

        const collectionsToRestore = Array.isArray(selectedCollections) && selectedCollections.length > 0
            ? selectedCollections.filter(col => backup.data[col] && MODEL_MAP[col])
            : Object.keys(backup.data).filter(col => MODEL_MAP[col]);

        let restoredCount = 0;
        const restoredDetails = {};

        for (const colName of collectionsToRestore) {
            const model = MODEL_MAP[colName];
            const docs = backup.data[colName];

            if (!model || !Array.isArray(docs)) continue;

            if (mode === 'overwrite') {
                // If overwrite, wipe collection except don't wipe active admin if User collection
                if (colName === 'User' && req.user?._id) {
                    await model.deleteMany({ _id: { $ne: req.user._id } });
                } else if (colName !== 'Setting') {
                    await model.deleteMany({});
                }
            }

            // Bulk upsert / insert
            let colRestored = 0;
            for (const doc of docs) {
                if (!doc._id) continue;
                
                if (mode === 'overwrite') {
                    await model.replaceOne({ _id: doc._id }, doc, { upsert: true });
                } else {
                    // Merge mode: update or insert
                    await model.findByIdAndUpdate(doc._id, doc, { upsert: true, new: true });
                }
                colRestored++;
            }

            restoredDetails[colName] = colRestored;
            restoredCount += colRestored;
        }

        // Log security restore event
        await Log.create({
            action: 'SYSTEM_RESTORED',
            message: `CRITICAL: Database restore performed by ${req.user?.fullName || 'Admin'} (Mode: ${mode.toUpperCase()}, Records: ${restoredCount})`,
            type: 'system',
            userId: req.user?._id
        });

        res.json({
            success: true,
            message: `System restored successfully! (${restoredCount} records processed across ${collectionsToRestore.length} collections)`,
            details: restoredDetails
        });
    } catch (error) {
        console.error('Error restoring database:', error);
        res.status(500).json({ success: false, message: 'Server error during restore operation', error: error.message });
    }
};

/**
 * @desc    Update automated backup configuration
 * @route   PUT /api/admin/backup/settings
 * @access  Private/Admin
 */
export const updateBackupSettings = async (req, res) => {
    try {
        const { autoBackupEnabled, backupFrequency, backupRetentionDays } = req.body;

        const settings = await Setting.findOneAndUpdate(
            {},
            {
                autoBackupEnabled: autoBackupEnabled !== undefined ? autoBackupEnabled : true,
                backupFrequency: backupFrequency || 'daily',
                backupRetentionDays: Number(backupRetentionDays) || 30
            },
            { new: true, upsert: true }
        );

        res.json({
            success: true,
            message: 'Backup settings updated successfully',
            settings: {
                autoBackupEnabled: settings.autoBackupEnabled,
                backupFrequency: settings.backupFrequency,
                backupRetentionDays: settings.backupRetentionDays,
                lastBackupDate: settings.lastBackupDate
            }
        });
    } catch (error) {
        console.error('Error updating backup settings:', error);
        res.status(500).json({ success: false, message: 'Server error updating backup settings', error: error.message });
    }
};
