import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";

// @desc    Create an assignment for a course
// @route   POST /api/assignments
// @access  Private (Instructor / Admin)
export const createAssignment = async (req, res) => {
    try {
        const { courseId, lessonId, title, description, attachmentUrl, dueDate, points } = req.body;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (course.instructorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to add assignments to this course" });
        }

        const assignment = await Assignment.create({
            courseId,
            lessonId: lessonId || null,
            title,
            description,
            attachmentUrl: attachmentUrl || null,
            dueDate: dueDate || null,
            points: points || 100,
        });

        res.status(201).json({ success: true, data: assignment });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all assignments for a course
// @route   GET /api/assignments/course/:courseId
// @access  Private
import Submission from "../models/Submission.js";

export const getAssignmentsByCourse = async (req, res) => {
    try {
        const assignments = await Assignment.find({ courseId: req.params.courseId, isDeleted: { $ne: true } })
            .populate("lessonId", "title")
            .sort({ createdAt: -1 });

        const enhancedAssignments = await Promise.all(assignments.map(async (a) => {
            const submissions = await Submission.find({ assignmentId: a._id });
            const submittedCount = submissions.length;
            const needsGradingCount = submissions.filter(sub => sub.status === "submitted").length;
            
            return {
                ...a.toObject(),
                submittedCount,
                needsGradingCount
            };
        }));

        res.status(200).json({ success: true, count: enhancedAssignments.length, data: enhancedAssignments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single assignment by ID
// @route   GET /api/assignments/:id
// @access  Private
export const getAssignmentById = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id)
            .populate("courseId", "title")
            .populate("lessonId", "title");

        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        res.status(200).json({ success: true, data: assignment });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update an assignment
// @route   PUT /api/assignments/:id
// @access  Private (Instructor / Admin)
export const updateAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        const updated = await Assignment.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: 'after',
            runValidators: true,
        });

        res.status(200).json({ success: true, data: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete an assignment
// @route   DELETE /api/assignments/:id
// @access  Private (Instructor / Admin)
export const deleteAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({ message: "Assignment not found" });
        }

        assignment.isDeleted = true;
        assignment.deletedAt = Date.now();
        await assignment.save();

        res.status(200).json({ success: true, message: "Assignment moved to Recycle Bin" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
