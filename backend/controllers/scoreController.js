import Score from "../models/Score.js";
import Quiz from "../models/Quiz.js";

// @desc    Submit quiz answers and record score
// @route   POST /api/scores
// @access  Private (Student)
export const submitQuiz = async (req, res) => {
    try {
        const { quizId, courseId, answers, timeTaken } = req.body;
        const studentId = req.user._id;

        const quiz = await Quiz.findById(quizId);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        // Grade the quiz
        let earnedPoints = 0;
        const gradedAnswers = quiz.questions.map((question) => {
            const studentAnswer = answers.find(
                (a) => a.questionId === question._id.toString()
            );
            const isCorrect =
                studentAnswer && studentAnswer.selectedAnswer === question.correctAnswer;
            if (isCorrect) earnedPoints += question.points || 1;

            return {
                questionId: question._id,
                selectedAnswer: studentAnswer?.selectedAnswer || null,
                isCorrect: !!isCorrect,
            };
        });

        const percentage =
            quiz.totalPoints > 0
                ? Math.round((earnedPoints / quiz.totalPoints) * 100)
                : 0;

        const passed = percentage >= quiz.passingScore;

        // Count how many times student has attempted this quiz
        const attemptCount = await Score.countDocuments({ studentId, quizId });

        const score = await Score.create({
            studentId,
            quizId,
            courseId,
            score: earnedPoints,
            totalPoints: quiz.totalPoints,
            percentage,
            passed,
            answers: gradedAnswers,
            attemptNumber: attemptCount + 1,
            timeTaken: timeTaken || 0,
        });

        res.status(201).json({ success: true, data: score });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all scores for the logged-in student
// @route   GET /api/scores/my
// @access  Private (Student)
export const getMyScores = async (req, res) => {
    try {
        const scores = await Score.find({ studentId: req.user._id })
            .populate("quizId", "title passingScore")
            .populate("courseId", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: scores.length, data: scores });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all scores for a quiz (Instructor / Admin)
// @route   GET /api/scores/quiz/:quizId
// @access  Private (Instructor / Admin)
export const getScoresByQuiz = async (req, res) => {
    try {
        const scores = await Score.find({ quizId: req.params.quizId })
            .populate("studentId", "fullName email")
            .sort({ percentage: -1 });

        res.status(200).json({ success: true, count: scores.length, data: scores });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single score result
// @route   GET /api/scores/:id
// @access  Private
export const getScoreById = async (req, res) => {
    try {
        const score = await Score.findById(req.params.id)
            .populate("studentId", "fullName email")
            .populate("quizId", "title questions passingScore")
            .populate("courseId", "title");

        if (!score) {
            return res.status(404).json({ message: "Score not found" });
        }

        res.status(200).json({ success: true, data: score });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
