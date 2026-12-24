import User from "../models/User.js";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import Certificate from "../models/Certificate.js";
import Score from "../models/Score.js";
import Payment from "../models/Payment.js";
import Review from "../models/Review.js";
import Log from "../models/Log.js";
import SecurityLog from "../models/SecurityLog.js";

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            const updatableFields = ['fullName', 'phone', 'bio', 'location', 'website', 'company', 'roleTitle', 'address', 'dob'];
            for (const field of updatableFields) {
                if (req.body[field] !== undefined) {
                    user[field] = req.body[field];
                }
            }

            if (req.body.avatar !== undefined) {
                user.avatar = req.body.avatar;
            }

            // Handle nested objects
            if (req.body.social) {
                user.social = { ...user.social, ...req.body.social };
            }
            if (req.body.preferences) {
                user.preferences = { ...user.preferences, ...req.body.preferences };
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                fullName: updatedUser.fullName,
                email: updatedUser.email,
                role: updatedUser.role,
                avatar: updatedUser.avatar,
                phone: updatedUser.phone,
                bio: updatedUser.bio,
                location: updatedUser.location,
                website: updatedUser.website,
                company: updatedUser.company,
                roleTitle: updatedUser.roleTitle,
                address: updatedUser.address,
                dob: updatedUser.dob,
                social: updatedUser.social,
                preferences: updatedUser.preferences,
                createdAt: updatedUser.createdAt,
            });
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user preferences (notifications, language, security)
// @route   PUT /api/users/preferences
// @access  Private
export const updatePreferences = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const prefKeys = [
            'emailNotifications', 'pushNotifications', 'courseUpdates', 'newsletterSubscribed',
            'language', 'timezone', 'profileVisibility', 'loginAlerts', 'autoLockTime', 'skills'
        ];
        
        prefKeys.forEach(key => {
            if (req.body[key] !== undefined) {
                user.preferences[key] = req.body[key];
            }
        });

        await user.save();
        res.json({ success: true, preferences: user.preferences });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete user account
// @route   DELETE /api/users/account
// @access  Private
export const deleteAccount = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        user.isDeleted = true;
        user.deletedAt = Date.now();
        user.isActive = false;
        await user.save();
        res.json({ success: true, message: 'Account moved to Recycle Bin. You can restore it within 30 days.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Change user password
// @route   PUT /api/users/password
// @access  Private
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, logoutOtherDevices } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) return res.status(404).json({ message: 'User not found' });

        // Check if current password is correct
        if (!(await user.matchPassword(currentPassword))) {
            return res.status(401).json({ message: 'Incorrect current password' });
        }

        // Check if new password is too short
        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }

        user.password = newPassword;
        
        if (logoutOtherDevices) {
            // Keep only current session if possible, or clear all to force re-login everywhere (including here)
            // Assuming clearing sessions means tokens become invalid (if stateful) or just empty the sessions array
            user.sessions = [];
        }

        await user.save();

        await SecurityLog.create({
            userId: user._id,
            action: "Password Changed",
            device: req.headers["user-agent"] || "Unknown Device",
            ip: req.ip || req.connection.remoteAddress,
            location: "Unknown Location",
            status: "warning"
        });

        res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Revoke a specific session
// @route   DELETE /api/users/security/sessions/:id
// @access  Private
export const revokeSession = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.sessions = user.sessions.filter(s => s._id.toString() !== req.params.sessionId);
        await user.save();
        
        await SecurityLog.create({
            userId: user._id,
            action: "Session Revoked",
            device: req.headers["user-agent"] || "System",
            ip: req.ip || req.connection.remoteAddress,
            location: "Unknown Location",
            status: "success"
        });

        res.json({ success: true, message: 'Session revoked successfully', sessions: user.sessions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Security Data (2FA, Sessions, Logs, Prefs)
// @route   GET /api/users/security
// @access  Private
export const getSecurityData = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("twoFactorEnabled sessions preferences");
        const logs = await SecurityLog.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10);
        res.json({ success: true, data: { ...user.toObject(), securityLogs: logs } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Revoke all sessions except current
// @route   DELETE /api/users/security/sessions
// @access  Private
export const revokeAllSessions = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.sessions = user.sessions.filter(s => s.ip === req.ip);
        await user.save();
        
        await SecurityLog.create({
            userId: user._id,
            action: "All Other Sessions Revoked",
            device: req.headers["user-agent"] || "System",
            ip: req.ip || req.connection.remoteAddress,
            location: "Unknown Location",
            status: "warning"
        });

        res.json({ success: true, message: 'All other sessions revoked', sessions: user.sessions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Toggle 2FA
// @route   PUT /api/users/2fa
// @access  Private
export const toggle2FA = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        user.twoFactorEnabled = !user.twoFactorEnabled;
        await user.save();

        await SecurityLog.create({
            userId: user._id,
            action: user.twoFactorEnabled ? "2-Step Verification Enabled" : "2-Step Verification Disabled",
            device: req.headers["user-agent"] || "Unknown Device",
            ip: req.ip || req.connection.remoteAddress,
            location: "Unknown Location",
            status: user.twoFactorEnabled ? "success" : "danger"
        });

        res.json({ success: true, twoFactorEnabled: user.twoFactorEnabled });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @desc    Get complete student dashboard statistics
// @route   GET /api/users/dashboard-stats
// @access  Private (Student)
export const getStudentDashboardStats = async (req, res) => {
    try {
        const studentId = req.user?._id;
        if (!studentId) {
            return res.status(401).json({ success: false, message: "User session expired. Please login again." });
        }

        // 1. Basic Counts
        const enrollments = await Enrollment.find({ studentId })
            .populate("courseId", "title thumbnail department level instructorId price status totalLessons");

        const certificates = await Certificate.find({ studentId })
            .populate("courseId", "title thumbnail department");

        const scores = await Score.find({ studentId })
            .populate("courseId", "title");

        // 2. Calculate Weekly Activity (Last 7 Days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        // Aggregate activity from all enrollments
        const activityMap = {}; // "YYYY-MM-DD" -> count
        enrollments.forEach(enr => {
            (enr.completedLessonsTimestamps || []).forEach(log => {
                if (log && log.completedAt) {
                    const logDate = new Date(log.completedAt);
                    if (!isNaN(logDate) && logDate >= sevenDaysAgo) {
                        const dateKey = logDate.toISOString().split('T')[0];
                        activityMap[dateKey] = (activityMap[dateKey] || 0) + 1;
                    }
                }
            });
        });

        const weeklyActivity = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toISOString().split('T')[0];
            weeklyActivity.push({
                day: d.toLocaleDateString('en-US', { weekday: 'short' }),
                count: activityMap[key] || 0
            });
        }

        // 3. Recommended Courses
        let userDepts = [];
        try {
            userDepts = [...new Set(enrollments.map(e => e.courseId?.department).filter(Boolean))];
        } catch (e) {
            console.error("[Stats] Error mapping userDepts:", e);
        }

        const recommendations = await Course.find({
            status: "published",
            _id: { $nin: enrollments.map(e => e.courseId?._id).filter(Boolean) },
            department: { $in: userDepts.length > 0 ? userDepts : ["Frontend", "Backend", "Design"] }
        }).limit(4);

        // 4. Focus Areas (Departments distribution)
        const deptCounts = {};
        let totalDepts = 0;
        enrollments.forEach(e => {
            if (e.courseId) {
                const dept = e.courseId.department || 'General';
                deptCounts[dept] = (deptCounts[dept] || 0) + 1;
                totalDepts++;
            }
        });
        
        const colors = ['#0563f3', '#10b981', '#ec4899', '#f59e0b', '#8b5cf6'];
        const focusAreas = Object.keys(deptCounts).map((dept, i) => ({
            subject: dept,
            percent: totalDepts > 0 ? Math.round((deptCounts[dept] / totalDepts) * 100) : 0,
            color: colors[i % colors.length]
        })).sort((a, b) => b.percent - a.percent).slice(0, 3);

        // 5. Learning Path (Timeline of courses)
        const learningPath = enrollments.slice(0, 4).map(e => {
            const progress = e.progressPercentage || 0;
            let status = 'locked';
            let date = 'Upcoming';
            
            if (progress >= 100) {
                status = 'completed';
                const lastLog = e.completedLessonsTimestamps && e.completedLessonsTimestamps.length > 0 
                    ? e.completedLessonsTimestamps[e.completedLessonsTimestamps.length - 1] 
                    : null;
                date = lastLog && lastLog.completedAt ? new Date(lastLog.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Completed';
            } else if (progress > 0) {
                status = 'current';
                date = 'In Progress';
            } else {
                status = 'current';
                date = 'Just Started';
            }
            
            return {
                title: e.courseId?.title || 'Enrolled Course',
                status,
                date
            };
        });

        // 6. Real Platform Live Ticker Activities
        const recentEnrollments = await Enrollment.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("studentId", "fullName")
            .populate("courseId", "title");

        const recentPublishedCourses = await Course.find({ status: "published" })
            .sort({ createdAt: -1 })
            .limit(3);

        const recentCertificates = await Certificate.find()
            .sort({ createdAt: -1 })
            .limit(3)
            .populate("studentId", "fullName")
            .populate("courseId", "title");

        const liveActivities = [];

        recentEnrollments.forEach(e => {
            if (e.studentId?.fullName && e.courseId?.title) {
                const name = e.studentId.fullName.split(' ')[0];
                liveActivities.push(`${name} enrolled in "${e.courseId.title}". 🎨`);
            }
        });

        recentCertificates.forEach(c => {
            if (c.studentId?.fullName && c.courseId?.title) {
                const name = c.studentId.fullName.split(' ')[0];
                liveActivities.push(`${name} completed "${c.courseId.title}" and earned a Certificate! 🏆`);
            }
        });

        recentPublishedCourses.forEach(c => {
            liveActivities.push(`New Course: "${c.title}" is now available. 🚀`);
        });

        if (req.user?.fullName) {
            liveActivities.push(`Welcome back, ${req.user.fullName.split(' ')[0]}! Keep up your learning momentum. 🔥`);
        }

        res.status(200).json({
            success: true,
            data: {
                enrollments: enrollments || [],
                certificates: certificates || [],
                scores: scores || [],
                weeklyActivity: weeklyActivity || [],
                recommendations: recommendations || [],
                liveActivities: liveActivities || [],
                focusAreas: (focusAreas && focusAreas.length > 0) ? focusAreas : [{ subject: 'General Learning', percent: 100, color: '#0563f3' }],
                learningPath: (learningPath && learningPath.length > 0) ? learningPath : [{ title: "Enroll in a course to start your path", status: "locked", date: "Upcoming" }]
            }
        });
    } catch (error) {
        console.error("CRITICAL ERROR in getStudentDashboardStats:", error);
        res.status(500).json({ 
            success: false, 
            message: "Internal Server Error in Dashboard Data", 
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

// @desc    Get instructor dashboard statistics
// @route   GET /api/users/instructor-stats
// @access  Private (Instructor/Admin)
export const getInstructorDashboardStats = async (req, res) => {
    try {
        const instructorId = req.user.role === "admin" && req.query.instructorId 
            ? req.query.instructorId 
            : req.user._id;

        // 1. Get all courses by this instructor
        const courses = await Course.find({ instructorId });
        const courseIds = courses.map(c => c._id);

        if (courseIds.length === 0) {
            return res.status(200).json({
                success: true,
                data: {
                    totalStudents: 0,
                    activeCourses: 0,
                    totalEarnings: 0,
                    rating: 0,
                    revenueData: [],
                    recentActivities: []
                }
            });
        }

        // 2. Get enrollments for these courses
        const enrollmentCount = await Enrollment.countDocuments({ courseId: { $in: courseIds } });
        
        // 3. Get payments for these courses
        const payments = await Payment.find({ courseId: { $in: courseIds }, status: "completed" });
        const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);
        
        // 4. Get reviews/ratings
        const reviews = await Review.find({ courseId: { $in: courseIds } });
        const avgRating = reviews.length > 0 
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
            : 0;

        // 5. Revenue Trend (Last 6 Months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1);

        const revenueTrendRaw = await Payment.aggregate([
            { $match: { courseId: { $in: courseIds }, status: "completed", createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },
                    revenue: { $sum: "$amount" }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        // Map trend to monthly data for frontend
        const monthsNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        
        // Fill in missing months to ensure the chart looks good
        const revenueData = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const m = d.getMonth() + 1;
            const y = d.getFullYear();
            
            const found = revenueTrendRaw.find(item => item._id.month === m && item._id.year === y);
            revenueData.push({
                month: monthsNames[m - 1],
                revenue: found ? found.revenue : 0
            });
        }

        // 6. Recent Activities for this instructor's courses
        const logs = await Log.find({ 
            $or: [
                { userId: instructorId }, // Admin actions on instructor courses, or instructor's own actions
                { message: { $regex: new RegExp(courseIds.join("|"), "i") } } // Enrollment logs etc
            ]
        })
        .populate("userId", "fullName avatar")
        .sort({ createdAt: -1 })
        .limit(10);

        const recentActivities = logs.map(l => ({
            id: l._id,
            text: l.message,
            time: new Date(l.createdAt).toLocaleDateString() + " " + new Date(l.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: l.action,
            category: l.type,
            user: l.userId?.fullName || "System"
        }));

        // 7. Calculate Quiz Pass Rate
        const scores = await Score.find({ courseId: { $in: courseIds } });
        const passedQuizzes = scores.filter(s => s.passed).length;
        const quizPassRate = scores.length > 0 
            ? Math.round((passedQuizzes / scores.length) * 100) 
            : 0;

        res.status(200).json({
            success: true,
            data: {
                totalStudents: enrollmentCount,
                activeCourses: courses.length,
                totalEarnings,
                rating: parseFloat(avgRating),
                revenueData,
                recentActivities,
                teachingHours: courses.reduce((sum, c) => sum + (c.totalLessons || 0), 0) * 1.5, // 1.5 hours per lesson average
                completionRate: 75, // Simplified mock for now
                quizPassRate
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Become an instructor
// @route   POST /api/users/become-instructor
// @access  Private
export const becomeInstructor = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (user.role === "instructor") {
            return res.status(400).json({ message: "You are already an instructor" });
        }

        user.role = "instructor";
        await user.save();

        res.json({ 
            success: true, 
            message: "Congratulations! You are now an instructor.",
            role: user.role 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user wishlist
// @route   GET /api/users/wishlist
// @access  Private
export const getWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate({
            path: "wishlist",
            populate: { path: "instructorId", select: "fullName avatar" }
        });
        res.status(200).json({ success: true, data: user ? user.wishlist : [] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add course to wishlist
// @route   POST /api/users/wishlist/:courseId
// @access  Private
export const addToWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const { courseId } = req.params;

        if (!user.wishlist.includes(courseId)) {
            user.wishlist.push(courseId);
            await user.save();
        }

        res.status(200).json({ success: true, message: "Course added to wishlist", data: user.wishlist });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove course from wishlist
// @route   DELETE /api/users/wishlist/:courseId
// @access  Private
export const removeFromWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const { courseId } = req.params;

        user.wishlist = user.wishlist.filter(id => id.toString() !== courseId);
        await user.save();

        res.status(200).json({ success: true, message: "Course removed from wishlist", data: user.wishlist });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

