import InstructorApplication from "../models/InstructorApplication.js";
import User from "../models/User.js";
import Instructor from "../models/Instructor.js";

// @desc    Submit instructor application
// @route   POST /api/applications/submit
// @access  Private (Student)
export const submitApplication = async (req, res) => {
    try {
        const applicationData = req.body;
        const userId = req.user._id;

        // 1. Check if user already has a pending application
        const user = await User.findById(userId);
        if (user.instructorStatus === 'pending') {
            return res.status(400).json({ message: "You already have a pending application." });
        }

        // 2. Check if user was rejected recently (30 days)
        if (user.instructorStatus === 'rejected' && user.lastApplicationDate) {
            const daysSinceLastApp = Math.floor((new Date() - new Date(user.lastApplicationDate)) / (1000 * 60 * 60 * 24));
            if (daysSinceLastApp < 30) {
                return res.status(400).json({ 
                    message: `You can re-apply in ${30 - daysSinceLastApp} days. Please use this time to improve your portfolio.` 
                });
            }
        }

        // 3. Create Application
        const application = await InstructorApplication.create({
            userId,
            ...applicationData
        });

        // 5. Update User Status
        user.instructorStatus = 'pending';
        user.lastApplicationDate = new Date();
        await user.save();

        res.status(201).json({ 
            success: true, 
            message: "Application submitted successfully! Our team will review it within 3-5 business days.",
            application 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get my application status
// @route   GET /api/applications/my-status
// @access  Private
export const getMyApplicationStatus = async (req, res) => {
    try {
        const application = await InstructorApplication.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
        res.json({ success: true, application });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all applications (Admin only)
// @route   GET /api/applications/admin/all
// @access  Private/Admin
export const getAllApplications = async (req, res) => {
    try {
        const applications = await InstructorApplication.find()
            .populate("userId", "fullName email avatar bio phone")
            .sort({ createdAt: -1 });
        res.json({ success: true, data: applications });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Review application (Approve/Reject)
// @route   PUT /api/applications/admin/:id/review
// @access  Private/Admin
export const reviewApplication = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;
        const applicationId = req.params.id;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: "Invalid status. Must be 'approved' or 'rejected'." });
        }

        const application = await InstructorApplication.findById(applicationId);
        if (!application) return res.status(404).json({ message: "Application not found." });

        application.status = status;
        application.rejectionReason = rejectionReason || "";
        application.reviewedBy = req.user._id;
        application.reviewedAt = new Date();
        await application.save();

        // Update User Role and Status
        const user = await User.findById(application.userId);
        user.instructorStatus = status;
        if (status === 'approved') {
            user.role = 'instructor';
            
            // Create Instructor Profile
            await Instructor.create({
                userId: user._id,
                name: `${application.firstName} ${application.lastName}`,
                title: application.currentRole,
                bio: application.bio || `Expert in ${application.department}`,
                image: user.avatar || "",
                department: application.department,
                skills: application.skills || []
            });
        }
        await user.save();

        res.json({ 
            success: true, 
            message: `Application ${status} successfully.`,
            application 
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
