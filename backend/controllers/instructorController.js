import Instructor from "../models/Instructor.js";

// @desc    Get all instructors
// @route   GET /api/instructors
// @access  Public
export const getInstructors = async (req, res) => {
    try {
        const instructors = await Instructor.find({});
        res.status(200).json({ success: true, data: instructors });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
