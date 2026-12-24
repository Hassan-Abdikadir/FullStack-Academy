import Lesson from "../models/Lesson.js";
import Course from "../models/Course.js";

// @desc    Create a new lesson for a course
// @route   POST /api/lessons
// @access  Private (Instructor / Admin)
export const createLesson = async (req, res) => {
    try {
        const { courseId, title, description, videoUrl, duration, order, resources } = req.body;

        // Verify the course exists and belongs to the instructor
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        if (course.instructorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to add lessons to this course" });
        }

        const lesson = await Lesson.create({
            courseId,
            title,
            description,
            videoUrl,
            duration,
            order,
            resources,
        });

        // Increment totalLessons and totalDuration in the course
        await Course.findByIdAndUpdate(courseId, {
            $inc: { totalLessons: 1, totalDuration: duration || 0 },
        });

        res.status(201).json({ success: true, data: lesson });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all lessons for a course
// @route   GET /api/lessons/course/:courseId
// @access  Public (or Private based on enrollment)
export const getLessonsByCourse = async (req, res) => {
    try {
        const lessons = await Lesson.find({ courseId: req.params.courseId, isDeleted: { $ne: true } }).sort({ order: 1 });

        res.status(200).json({ success: true, count: lessons.length, data: lessons });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single lesson by ID
// @route   GET /api/lessons/:id
// @access  Private
export const getLessonById = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id).populate("courseId", "title");

        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        res.status(200).json({ success: true, data: lesson });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a lesson
// @route   PUT /api/lessons/:id
// @access  Private (Instructor / Admin)
export const updateLesson = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        const updatedLesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: 'after',
            runValidators: true,
        });

        res.status(200).json({ success: true, data: updatedLesson });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a lesson
// @route   DELETE /api/lessons/:id
// @access  Private (Instructor / Admin)
export const deleteLesson = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        lesson.isDeleted = true;
        lesson.deletedAt = Date.now();
        await lesson.save();

        // Decrement course lesson count
        await Course.findByIdAndUpdate(lesson.courseId, {
            $inc: { totalLessons: -1, totalDuration: -(lesson.duration || 0) },
        });

        res.status(200).json({ success: true, message: "Lesson moved to Recycle Bin" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
