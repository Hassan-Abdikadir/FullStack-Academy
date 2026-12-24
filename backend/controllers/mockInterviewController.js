import MockInterview from "../models/MockInterview.js";

// @desc    Get student mock interview history
// @route   GET /api/ai/mock-interviews
// @access  Private
export const getMyMockInterviews = async (req, res) => {
    try {
        const interviews = await MockInterview.find({ studentId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: interviews });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Save mock interview / exam result
// @route   POST /api/ai/mock-interviews
// @access  Private
export const saveMockInterview = async (req, res) => {
    try {
        const { topic, score, transcript, feedback } = req.body;
        const result = await MockInterview.create({
            studentId: req.user._id,
            topic,
            score: score || 0,
            transcript: transcript || [],
            feedback: feedback || "",
        });
        res.status(201).json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
