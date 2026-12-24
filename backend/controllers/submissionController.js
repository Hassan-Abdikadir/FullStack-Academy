import Submission from "../models/Submission.js";
import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import Notification from "../models/Notification.js";

// @desc    Submit an assignment
// @route   POST /api/submissions
// @access  Private (Student)
export const submitAssignment = async (req, res) => {
    try {
        const { assignmentId, content, fileUrl } = req.body;

        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        // Check if student is enrolled in the course
        const Enrollment = (await import("../models/Enrollment.js")).default;
        const enrollment = await Enrollment.findOne({ 
            studentId: req.user._id, 
            courseId: assignment.courseId 
        });

        if (!enrollment) {
            return res.status(403).json({ message: "You are not enrolled in this course" });
        }

        // Check if already submitted
        const existing = await Submission.findOne({ 
            assignmentId, 
            studentId: req.user._id 
        });

        if (existing) {
            return res.status(400).json({ message: "You have already submitted this assignment" });
        }

        const submission = await Submission.create({
            assignmentId,
            studentId: req.user._id,
            courseId: assignment.courseId,
            content,
            fileUrl: fileUrl || null,
        });

        // Notify Instructor
        const notification = await Notification.create({
            recipient: assignment.courseId.instructorId,
            sender: req.user._id,
            type: "assignment_submission",
            title: "New Assignment Submission",
            message: `${req.user.fullName} has submitted work for "${assignment.title}"`,
            link: `/dashboard/instructor/assignments`
        });

        const io = req.app.get('io');
        if (io) {
            io.to(assignment.courseId.instructorId.toString()).emit('new_notification', notification);
        }

        res.status(201).json({ success: true, data: submission });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all submissions for an assignment (Instructor only)
// @route   GET /api/submissions/assignment/:assignmentId
// @access  Private (Instructor / Admin)
export const getAssignmentSubmissions = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.assignmentId);
        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        const submissions = await Submission.find({ assignmentId: req.params.assignmentId })
            .populate("studentId", "fullName email avatar")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: submissions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get student's own submissions for a course
// @route   GET /api/submissions/my-submissions/:courseId
// @access  Private (Student)
export const getStudentSubmissions = async (req, res) => {
    try {
        const submissions = await Submission.find({ 
            studentId: req.user._id,
            courseId: req.params.courseId
        }).populate("assignmentId", "title");

        res.status(200).json({ success: true, data: submissions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Grade a submission
// @route   PUT /api/submissions/:id/grade
// @access  Private (Instructor / Admin)
export const gradeSubmission = async (req, res) => {
    try {
        const { grade, feedback } = req.body;
        const submission = await Submission.findById(req.params.id).populate("courseId").populate("assignmentId");

        if (!submission) {
            return res.status(404).json({ message: "Submission not found" });
        }

        // Only the instructor who owns the course or an admin can grade
        if (submission.courseId.instructorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to grade this submission" });
        }

        submission.grade = grade;
        submission.feedback = feedback;
        submission.status = "graded";
        submission.gradedAt = Date.now();
        submission.gradedBy = req.user._id;

        await submission.save();

        // Create notification for student
        const notification = await Notification.create({
            recipient: submission.studentId,
            sender: req.user._id,
            type: "assignment_graded",
            title: "Assignment Graded",
            message: `Your work for "${submission.assignmentId.title}" has been graded: ${grade}%`,
            link: `/dashboard/student/play/${submission.courseId._id}?tab=assignments`
        });

        // Emit real-time notification if socket is available
        const io = req.app.get('io');
        if (io) {
            io.to(submission.studentId.toString()).emit('new_notification', notification);
        }

        res.status(200).json({ success: true, data: submission });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get submission details
// @route   GET /api/submissions/:id
// @access  Private
export const getSubmissionById = async (req, res) => {
    try {
        const submission = await Submission.findById(req.params.id)
            .populate("studentId", "fullName avatar email")
            .populate("assignmentId", "title description dueDate");

        if (!submission) {
            return res.status(404).json({ message: "Submission not found" });
        }

        res.status(200).json({ success: true, data: submission });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
