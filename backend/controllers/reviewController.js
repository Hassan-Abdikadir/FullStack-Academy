import Review from "../models/Review.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

// @desc    Create a review for a course
// @route   POST /api/reviews
// @access  Private (Student)
export const createReview = async (req, res) => {
    try {
        const { courseId, rating, comment } = req.body;
        const studentId = req.user._id;

        // Check if student is enrolled in the course
        const enrollment = await Enrollment.findOne({ studentId, courseId });
        if (!enrollment) {
            return res.status(403).json({ message: "You must be enrolled to review this course" });
        }

        // Check if already reviewed
        const existingReview = await Review.findOne({ studentId, courseId });
        if (existingReview) {
            return res.status(400).json({ message: "You have already reviewed this course" });
        }

        const review = await Review.create({ studentId, courseId, rating, comment });

        res.status(201).json({ success: true, data: review });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all reviews for a course
// @route   GET /api/reviews/course/:courseId
// @access  Public
export const getReviewsByCourse = async (req, res) => {
    try {
        const reviews = await Review.find({ courseId: req.params.courseId })
            .populate("studentId", "fullName avatar")
            .sort({ createdAt: -1 });

        // Calculate average rating
        const avgRating =
            reviews.length > 0
                ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                : 0;

        res.status(200).json({ success: true, count: reviews.length, avgRating, data: reviews });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a review
// @route   PUT /api/reviews/:id
// @access  Private (Student who wrote it)
export const updateReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        if (review.studentId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to update this review" });
        }

        const updated = await Review.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: 'after',
            runValidators: true,
        });

        res.status(200).json({ success: true, data: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private (Student who wrote it / Admin)
export const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        if (review.studentId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to delete this review" });
        }

        await Review.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: "Review deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
