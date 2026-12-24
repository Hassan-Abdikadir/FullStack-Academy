import Section from "../models/Section.js";
import Lesson from "../models/Lesson.js";
import catchAsync from "../utils/catchAsync.js";

// @desc    Get all sections for a course (with lessons)
// @route   GET /api/courses/:courseId/sections
// @access  Public
export const getSections = catchAsync(async (req, res) => {
    const { courseId } = req.params;

    const sections = await Section.find({ courseId, isDeleted: { $ne: true } }).sort({ order: 1 });

    // Fetch lessons for each section
    const sectionsWithLessons = await Promise.all(
        sections.map(async (section) => {
            const lessons = await Lesson.find({ sectionId: section._id, isDeleted: { $ne: true } }).sort({ order: 1 });
            return {
                ...section.toObject(),
                lectures: lessons // CourseContent.jsx expects "lectures"
            };
        })
    );

    res.status(200).json({ success: true, data: sectionsWithLessons });
});

// @desc    Add a new section to a course
// @route   POST /api/courses/:courseId/sections
// @access  Private (Instructor / Admin)
export const addSection = catchAsync(async (req, res) => {
    const { courseId } = req.params;
    const { title, order } = req.body;

    const section = await Section.create({
        courseId,
        title,
        order: order || 0,
    });

    res.status(201).json({ success: true, data: section });
});

// @desc    Delete a section
// @route   DELETE /api/courses/:courseId/sections/:sectionId
// @access  Private (Instructor / Admin)
export const deleteSection = catchAsync(async (req, res) => {
    const { sectionId } = req.params;

    const section = await Section.findById(sectionId);
    if (!section) {
        return res.status(404).json({ message: "Section not found" });
    }

    section.isDeleted = true;
    section.deletedAt = Date.now();
    await section.save();

    // Optionally: what happens to lessons in this section? 
    // They are usually moved to "no section" or deleted.
    // For now, we'll leave them with the sectionId, but they won't show up since section is deleted.

    res.status(200).json({ success: true, message: "Section moved to Recycle Bin" });
});
