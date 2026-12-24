import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import { awardPoints } from "./gamificationController.js";
import User from "../models/User.js";
import Lesson from "../models/Lesson.js";
import Certificate from "../models/Certificate.js";

// @desc    Enroll a student in a course
// @route   POST /api/enrollments
// @access  Private (Student)
export const enrollInCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        const studentId = req.user._id;

        // Check if course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Check if course is published
        if (course.status !== "published") {
            return res.status(400).json({ message: "This course is not currently available for enrollment" });
        }

        // Prevent instructor from enrolling in their own course
        if (course.instructorId.toString() === studentId.toString()) {
            return res.status(400).json({ message: "Instructors cannot enroll in their own courses" });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({ studentId, courseId });
        if (existingEnrollment) {
            return res.status(400).json({ message: "Already enrolled in this course" });
        }

        // Create enrollment and save to the "enrollment" collection
        const enrollment = await Enrollment.create({ studentId, courseId });

        // Add course to user's enrolledCourses
        await User.findByIdAndUpdate(studentId, {
            $push: { enrolledCourses: courseId },
        });

        res.status(201).json({ success: true, message: "Successfully enrolled in the course", data: enrollment });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all enrollments for current student
// @route   GET /api/enrollments/my
// @access  Private (Student)
export const getMyEnrollments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ studentId: req.user._id })
            .populate("courseId", "title thumbnail department level instructorId price status totalLessons");

        res.status(200).json({ success: true, count: enrollments.length, data: enrollments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all students enrolled in a course (for instructor)
// @route   GET /api/enrollments/course/:courseId
// @access  Private (Instructor / Admin)
export const getCourseEnrollments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ courseId: req.params.courseId })
            .populate("studentId", "fullName email avatar");

        res.status(200).json({ success: true, count: enrollments.length, data: enrollments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark a lesson as completed and update progress
// @route   PUT /api/enrollments/progress
// @access  Private (Student)
export const updateProgress = async (req, res) => {
    try {
        const { courseId, lessonId } = req.body;
        const studentId = req.user._id;

        const enrollment = await Enrollment.findOne({ studentId, courseId });
        if (!enrollment) {
            return res.status(404).json({ message: "Enrollment not found" });
        }

        // Add lesson if not already completed
        if (!enrollment.completedLessons.includes(lessonId)) {
            enrollment.completedLessons.push(lessonId);
            enrollment.completedLessonsTimestamps.push({ lessonId, completedAt: new Date() });
        }

        // Recalculate progress percentage
        const totalLessons = await Lesson.countDocuments({ courseId });
        const completedCount = enrollment.completedLessons.length;
        enrollment.progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

        // Mark as completed if 100%
        if (enrollment.progressPercentage >= 100) {
            const wasAlreadyCompleted = enrollment.status === "completed";
            enrollment.status = "completed";
            enrollment.completedAt = new Date();

            // Automatically issue certificate if not already issued
            if (!wasAlreadyCompleted) {
                const existingCert = await Certificate.findOne({ studentId, courseId });
                if (!existingCert) {
                    await Certificate.create({ studentId, courseId });
                }
            }
        }

        await enrollment.save();

        // Award points for lesson completion
        await awardPoints(req.user._id, 50);

        res.status(200).json({ success: true, data: enrollment });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a specific enrollment
// @route   GET /api/enrollments/:id
// @access  Private
export const getEnrollmentById = async (req, res) => {
    try {
        const enrollment = await Enrollment.findById(req.params.id)
            .populate("studentId", "fullName email")
            .populate("courseId", "title department");

        if (!enrollment) {
            return res.status(404).json({ message: "Enrollment not found" });
        }

        res.status(200).json({ success: true, data: enrollment });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
