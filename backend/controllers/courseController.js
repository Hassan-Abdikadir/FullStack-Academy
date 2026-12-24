import Course from "../models/Course.js";
import User from "../models/User.js";
import Lesson from "../models/Lesson.js";
import Section from "../models/Section.js";
import Quiz from "../models/Quiz.js";
import Review from "../models/Review.js";
import Assignment from "../models/Assignment.js";
import LiveSession from "../models/LiveSession.js";
import Enrollment from "../models/Enrollment.js";
import Log from "../models/Log.js";
import catchAsync from "../utils/catchAsync.js";

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private (Instructor / Admin)
export const createCourse = catchAsync(async (req, res) => {
    const {
        title, subtitle, description, department, level, price,
        thumbnail, requirements, whatYouWillLearn, language,
        promoVideoUrl, targetAudience, status
    } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Course title is required.' });
    }
    if (!description || !description.trim()) {
        return res.status(400).json({ success: false, message: 'Course description is required.' });
    }
    if (!department) {
        return res.status(400).json({ success: false, message: 'Category / Department is required.' });
    }

    // Base64 thumbnails are too large for MongoDB (16MB BSON limit). Skip; instructor can upload later.
    const safeThumb = thumbnail && thumbnail.startsWith('data:') ? null : (thumbnail || null);

    const initialStatus = status || 'published';

    // Get instructor full name to embed in course doc
    const instructor = await User.findById(req.user._id).select('name').lean().catch(() => null);

    const course = await Course.create({
        title: title.trim(),
        subtitle: subtitle?.trim() || '',
        description: description.trim(),
        department,
        level: (level || 'beginner').toLowerCase(),
        language: language || 'English & Somali',
        promoVideoUrl: promoVideoUrl || null,
        targetAudience: Array.isArray(targetAudience) ? targetAudience.filter(Boolean) : [],
        instructorId: req.user._id,
        instructorName: instructor?.name || req.user.name || '',
        price: parseFloat(price) || 0,
        thumbnail: safeThumb,
        requirements: Array.isArray(requirements) ? requirements.filter(Boolean) : [],
        whatYouWillLearn: Array.isArray(whatYouWillLearn) ? whatYouWillLearn.filter(Boolean) : [],
        status: initialStatus,
        isPublished: initialStatus === 'published',
    });

    // Add to instructor's createdCourses (non-critical)
    if (req.user?._id) {
        await User.findByIdAndUpdate(req.user._id, {
            $push: { createdCourses: course._id },
        }).catch(err => console.error('Could not update user createdCourses:', err));
    }

    // Audit log (non-critical)
    await Log.create({
        userId: req.user._id,
        action: 'COURSE_CREATED',
        message: `New course created: ${title}`,
        type: 'content',
        ipAddress: req.ip || req.connection?.remoteAddress,
    }).catch(err => console.error('Could not create Log entry:', err));

    res.status(201).json({ success: true, data: course });
});

// @desc    Get all published courses
// @route   GET /api/courses
// @access  Public
export const getAllCourses = async (req, res) => {
    try {
        const { department, level, search } = req.query;

        const filter = {
            $or: [{ status: "published" }, { isPublished: true }],
            isDeleted: { $ne: true }
        };

        if (department) filter.department = department;
        if (level) filter.level = level;
        if (search) filter.title = { $regex: search, $options: "i" };

        const courses = await Course.aggregate([
            { $match: filter },
            {
                $lookup: {
                    from: "users",
                    localField: "instructorId",
                    foreignField: "_id",
                    as: "instructorDetails"
                }
            },
            {
                $unwind: {
                    path: "$instructorDetails",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: "enrollments",
                    localField: "_id",
                    foreignField: "courseId",
                    as: "enrollments"
                }
            },
            {
                $lookup: {
                    from: "reviews",
                    localField: "_id",
                    foreignField: "courseId",
                    as: "reviews"
                }
            },
            {
                $lookup: {
                    from: "lessons",
                    localField: "_id",
                    foreignField: "courseId",
                    as: "lessonsList"
                }
            },
            {
                $addFields: {
                    instructorId: {
                        _id: "$instructorDetails._id",
                        fullName: "$instructorDetails.fullName",
                        avatar: "$instructorDetails.avatar",
                        email: "$instructorDetails.email"
                    },
                    instructorName: "$instructorDetails.fullName",
                    studentCount: { $size: "$enrollments" },
                    reviewCount: { $size: "$reviews" },
                    totalLessons: { $size: "$lessonsList" },
                    averageRating: {
                        $cond: [
                            { $gt: [{ $size: "$reviews" }, 0] },
                            { $avg: "$reviews.rating" },
                            0
                        ]
                    }
                }
            },
            {
                $project: {
                    enrollments: 0,
                    reviews: 0,
                    instructorDetails: 0
                }
            },
            { $sort: { createdAt: -1 } }
        ]);
        
        res.status(200).json({ success: true, count: courses.length, data: courses });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single course by ID
// @route   GET /api/courses/:id
// @access  Public
export const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate("instructorId", "fullName avatar email");

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Fetch related sections
        const sections = await Section.find({ courseId: course._id, isDeleted: { $ne: true } }).sort({ order: 1 });

        // Fetch related lessons (exclude soft-deleted)
        const lessons = await Lesson.find({ courseId: course._id, isDeleted: { $ne: true } }).sort({ order: 1 });

        // Fetch related quizzes
        const quizzes = await Quiz.find({ courseId: course._id });

        // Fetch related assignments
        const assignments = await Assignment.find({ courseId: course._id }).sort({ order: 1 });

        // Fetch related upcoming live sessions
        const liveSessions = await LiveSession.find({ 
            courseId: course._id, 
            status: { $in: ["upcoming", "live"] } 
        }).sort({ scheduledAt: 1 });

        // Fetch enrollment count
        const studentCount = await Enrollment.countDocuments({ courseId: course._id });

        // Aggregate review stats
        const reviews = await Review.find({ courseId: course._id });
        const reviewCount = reviews.length;
        const averageRating = reviewCount > 0 
            ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviewCount 
            : 0;

        // Convert to object to add dynamic fields
        const courseObj = course.toObject();
        courseObj.sections = sections;
        courseObj.lessons = lessons;
        courseObj.quizzes = quizzes;
        courseObj.assignments = assignments;
        courseObj.liveSessions = liveSessions;
        courseObj.reviewCount = reviewCount;
        courseObj.averageRating = averageRating;
        courseObj.studentCount = studentCount;

        res.status(200).json({ success: true, data: courseObj });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private (Instructor who owns it / Admin)
export const updateCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        // Only the instructor who created it or an admin can update
        if (course.instructorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to update this course" });
        }

        const updatedCourse = await Course.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: 'after',
            runValidators: true,
        });

        res.status(200).json({ success: true, data: updatedCourse });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private (Admin only)
export const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }

        course.isDeleted = true;
        course.deletedAt = Date.now();
        await course.save();

        await Log.create({
            userId: req.user._id,
            action: "COURSE_DELETED",
            message: `Course moved to Recycle Bin: ${course.title}`,
            type: "content",
            ipAddress: req.ip || req.connection.remoteAddress
        });

        res.status(200).json({ success: true, message: "Course moved to Recycle Bin" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get courses created by the logged-in instructor
// @route   GET /api/courses/my-courses
// @access  Private (Instructor)
export const getInstructorCourses = catchAsync(async (req, res) => {
    const courses = await Course.aggregate([
        { $match: { instructorId: req.user._id, isDeleted: { $ne: true } } },
        { 
            $lookup: {
                from: "enrollments",
                localField: "_id",
                foreignField: "courseId",
                as: "enrollments"
            }
        },
        {
            $lookup: {
                from: "reviews",
                localField: "_id",
                foreignField: "courseId",
                as: "reviews"
            }
        },
        {
            $addFields: {
                studentCount: { $size: "$enrollments" },
                reviewCount: { $size: "$reviews" },
                averageRating: {
                    $cond: [
                        { $gt: [{ $size: "$reviews" }, 0] },
                        { $avg: "$reviews.rating" },
                        0
                    ]
                }
            }
        },
        {
            $project: {
                enrollments: 0,
                reviews: 0
            }
        },
        { $sort: { createdAt: -1 } }
    ]);

    res.status(200).json({ success: true, count: courses.length, data: courses });
});
