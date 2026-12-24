import LiveSession from "../models/LiveSession.js";
import Notification from "../models/Notification.js";
import Enrollment from "../models/Enrollment.js";

// @desc    Create a live session
// @route   POST /api/live-sessions
// @access  Private (Instructor)
export const createLiveSession = async (req, res) => {
    try {
        const { courseId, title, description, scheduledAt, date, time, duration, meetingLink } = req.body;

        let finalScheduledAt = scheduledAt;
        if (!finalScheduledAt && date) {
            finalScheduledAt = time ? new Date(`${date}T${time}`) : new Date(date);
        }
        if (!finalScheduledAt || isNaN(new Date(finalScheduledAt).getTime())) {
            finalScheduledAt = new Date();
        }

        const session = await LiveSession.create({
            courseId,
            instructorId: req.user._id,
            title,
            description,
            scheduledAt: finalScheduledAt,
            duration: Number(duration) || 60,
            meetingLink
        });

        res.status(201).json({ success: true, data: session });
    } catch (error) {
        console.error("createLiveSession error:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get live sessions for an instructor
// @route   GET /api/live-sessions/my
// @access  Private (Instructor)
export const getMyLiveSessions = async (req, res) => {
    try {
        const sessions = await LiveSession.find({ instructorId: req.user._id })
            .populate("courseId", "title")
            .sort({ scheduledAt: 1 });

        res.status(200).json({ success: true, count: sessions.length, data: sessions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a live session
// @route   DELETE /api/live-sessions/:id
// @access  Private (Instructor)
export const deleteLiveSession = async (req, res) => {
    try {
        const session = await LiveSession.findById(req.params.id);

        if (!session) {
            return res.status(404).json({ message: "Session not found" });
        }

        if (session.instructorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await LiveSession.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: "Session cancelled" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a live session (e.g. Start Session)
// @route   PUT /api/live-sessions/:id
// @access  Private (Instructor)
export const updateLiveSession = async (req, res) => {
    try {
        const session = await LiveSession.findById(req.params.id);
        if (!session) return res.status(404).json({ message: "Session not found" });

        if (session.instructorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        const { status } = req.body;
        const previousStatus = session.status;
        
        const updated = await LiveSession.findByIdAndUpdate(req.params.id, req.body, { 
            returnDocument: 'after', runValidators: true 
        });

        // If session just went LIVE, notify all enrolled students
        if (status === "live" && previousStatus !== "live") {
            const enrollments = await Enrollment.find({ courseId: session.courseId });
            const studentIds = enrollments.map(e => e.studentId);

            // Create notifications in DB
            const notifications = studentIds.map(id => ({
                recipient: id,
                sender: req.user._id,
                type: "live_session_start",
                title: "Live Session Started!",
                message: `The instructor has started the live session: "${session.title}"`,
                link: `/dashboard/student/play/${session.courseId}?tab=live`
            }));
            
            await Notification.insertMany(notifications);

            // Emit to each student's room
            const io = req.app.get('io');
            if (io) {
                studentIds.forEach(id => {
                    io.to(id.toString()).emit('new_notification', {
                        type: "live_session_start",
                        title: "Live Session Started!",
                        message: `The instructor has started the live session: "${session.title}"`,
                        link: `/dashboard/student/play/${session.courseId}?tab=live`
                    });
                });
            }
        }

        res.status(200).json({ success: true, data: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
