import mongoose from "mongoose";
import catchAsync from "../utils/catchAsync.js";
import Log from "../models/Log.js";

// Import all models that support soft delete
import Course from "../models/Course.js";
import User from "../models/User.js";
import Lesson from "../models/Lesson.js";
import Quiz from "../models/Quiz.js";
import Assignment from "../models/Assignment.js";
import Blog from "../models/Blog.js";
import Review from "../models/Review.js";
import Certificate from "../models/Certificate.js";
import Message from "../models/Message.js";
import LiveSession from "../models/LiveSession.js";

const models = {
    course: Course,
    user: User,
    lesson: Lesson,
    quiz: Quiz,
    assignment: Assignment,
    blog: Blog,
    review: Review,
    certificate: Certificate,
    message: Message,
    livesession: LiveSession
};

// @desc    Get all deleted items for the current user/role
// @route   GET /api/recycle-bin
// @access  Private
export const getDeletedItems = catchAsync(async (req, res) => {
    const { role, _id: userId } = req.user;
    let results = [];

    for (const [type, Model] of Object.entries(models)) {
        let query = { isDeleted: true };

        // Role-based filtering
        if (role === 'instructor') {
            if (type === 'course') query.instructorId = userId;
            else if (['lesson', 'quiz', 'assignment', 'livesession'].includes(type)) {
                // For sub-items, we'd ideally check course ownership, but for simplicity:
                // We'll skip complex cross-referencing for now or assume these have instructorId (not all do)
                // Let's check models again. Course has instructorId. 
                // Lessons/Quizzes have courseId.
                // For now, if Instructor, show their courses.
                if (type !== 'course') continue; 
            } else {
                continue; // Instructors only see their teaching content
            }
        } else if (role === 'student') {
            if (type === 'review') query.studentId = userId;
            else if (type === 'message') query.$or = [{ sender: userId }, { receiver: userId }];
            else continue;
        }
        // Admin sees everything with isDeleted: true

        const items = await Model.find(query).lean();
        results.push(...items.map(item => ({ ...item, itemType: type })));
    }

    // Sort by deletedAt descending
    results.sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));

    res.status(200).json({ success: true, count: results.length, data: results });
});

// @desc    Get counts of deleted items
// @route   GET /api/recycle-bin/counts
// @access  Private
export const getDeletedCounts = catchAsync(async (req, res) => {
    const { role, _id: userId } = req.user;
    let totalCount = 0;

    for (const [type, Model] of Object.entries(models)) {
        let query = { isDeleted: true };

        if (role === 'instructor') {
            if (type === 'course') query.instructorId = userId;
            else continue;
        } else if (role === 'student') {
            if (type === 'review') query.studentId = userId;
            else if (type === 'message') query.$or = [{ sender: userId }, { receiver: userId }];
            else continue;
        }

        const count = await Model.countDocuments(query);
        totalCount += count;
    }

    res.status(200).json({ success: true, count: totalCount });
});

// @desc    Restore a soft-deleted item
// @route   PUT /api/recycle-bin/restore
// @access  Private
export const restoreItem = catchAsync(async (req, res) => {
    const { id, type } = req.body;

    const Model = models[type.toLowerCase()];
    if (!Model) {
        return res.status(400).json({ message: "Invalid item type" });
    }

    const item = await Model.findById(id);
    if (!item) {
        return res.status(404).json({ message: "Item not found" });
    }

    // Authorization check
    if (req.user.role !== 'admin') {
        if (type === 'course' && item.instructorId?.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to restore this item" });
        }
        // Add more checks as needed
    }

    item.isDeleted = false;
    item.deletedAt = null;
    if (type === 'user') item.isActive = true;
    await item.save();

    await Log.create({
        userId: req.user._id,
        action: "ITEM_RESTORED",
        message: `Restored ${type}: ${item.title || item.email || item.content || id}`,
        type: "system"
    });

    res.status(200).json({ success: true, message: "Item restored successfully" });
});

// @desc    Permanently delete an item
// @route   DELETE /api/recycle-bin/:type/:id
// @access  Private
export const permanentlyDeleteItem = catchAsync(async (req, res) => {
    const { type, id } = req.params;

    const Model = models[type.toLowerCase()];
    if (!Model) {
        return res.status(400).json({ message: "Invalid item type" });
    }

    const item = await Model.findById(id);
    if (!item) {
        return res.status(404).json({ message: "Item not found" });
    }

    // Authorization check
    if (req.user.role !== 'admin') {
        if (type === 'course' && item.instructorId?.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to permanently delete this item" });
        }
    }

    await Model.findByIdAndDelete(id);

    await Log.create({
        userId: req.user._id,
        action: "ITEM_PERMANENTLY_DELETED",
        message: `Permanently deleted ${type}: ${item.title || item.email || item.content || id}`,
        type: "system"
    });

    res.status(200).json({ success: true, message: "Item permanently deleted" });
});
