import Quiz from "../models/Quiz.js";
import Course from "../models/Course.js";

// @desc    Create a quiz for a course
// @route   POST /api/quizzes
// @access  Private (Instructor / Admin)
export const createQuiz = async (req, res) => {
    try {
        const { courseId, lessonId, title, description, questions, passingScore, timeLimit } = req.body;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Only the course instructor or admin can create a quiz
        if (course.instructorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to add quizzes to this course" });
        }

        // Calculate total points from questions
        const totalPoints = questions?.reduce((sum, q) => sum + (q.points || 1), 0) || 0;

        const quiz = await Quiz.create({
            courseId,
            lessonId: lessonId || null,
            title,
            description,
            questions: questions || [],
            totalPoints,
            passingScore: passingScore || 50,
            timeLimit: timeLimit || null,
        });

        res.status(201).json({ success: true, data: quiz });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

import Score from "../models/Score.js";

// @desc    Get all quizzes for a course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
export const getQuizzesByCourse = async (req, res) => {
    try {
        const quizzes = await Quiz.find({ courseId: req.params.courseId, isDeleted: { $ne: true } }).sort({ createdAt: 1 });
        
        // Enhance quizzes with stats from Score model
        const quizData = await Promise.all(quizzes.map(async (q) => {
            const scores = await Score.find({ quizId: q._id });
            const completions = scores.length;
            const avgScore = completions > 0 
                ? Math.round(scores.reduce((s, sc) => s + sc.percentage, 0) / completions)
                : 0;
            
            return {
                ...q.toObject(),
                completions,
                avgScore
            };
        }));

        res.status(200).json({ success: true, count: quizzes.length, data: quizData });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single quiz by ID
// @route   GET /api/quizzes/:id
// @access  Private
export const getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id).populate("courseId", "title");

        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        res.status(200).json({ success: true, data: quiz });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a quiz
// @route   PUT /api/quizzes/:id
// @access  Private (Instructor / Admin)
export const updateQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        // Recalculate totalPoints if questions are updated
        if (req.body.questions) {
            req.body.totalPoints = req.body.questions.reduce((sum, q) => sum + (q.points || 1), 0);
        }

        const updated = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: 'after',
            runValidators: true,
        });

        res.status(200).json({ success: true, data: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a quiz
// @route   DELETE /api/quizzes/:id
// @access  Private (Instructor / Admin)
export const deleteQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        quiz.isDeleted = true;
        quiz.deletedAt = Date.now();
        await quiz.save();

        res.status(200).json({ success: true, message: "Quiz moved to Recycle Bin" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
