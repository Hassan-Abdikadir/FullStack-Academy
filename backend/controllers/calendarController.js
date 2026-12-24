import CalendarEvent from "../models/CalendarEvent.js";

// @desc    Get calendar events for user
// @route   GET /api/calendar/events
// @access  Private
export const getMyCalendarEvents = async (req, res) => {
    try {
        let events = await CalendarEvent.find({ studentId: req.user._id }).sort({ date: 1 });

        if (events.length === 0) {
            const defaults = [
                {
                    studentId: req.user._id,
                    title: 'Live Workshop: Building Realtime Microservices with Socket.io',
                    type: 'live',
                    date: '2026-08-16',
                    time: '04:00 PM - 05:30 PM',
                    course: 'Backend Systems Engineering',
                    instructor: 'Dr. Abdirahman Ali',
                    link: '#'
                },
                {
                    studentId: req.user._id,
                    title: 'Deadline: React 19 Custom Hooks Assignment',
                    type: 'assignment',
                    date: '2026-08-18',
                    time: '11:59 PM',
                    course: 'Full-Stack MERN Architecture',
                    instructor: 'Eng. Layla Hassan',
                    link: '#'
                },
                {
                    studentId: req.user._id,
                    title: 'Midterm Quiz: Docker Containers & Orchestration',
                    type: 'quiz',
                    date: '2026-08-20',
                    time: '02:00 PM - 03:00 PM',
                    course: 'DevOps & Cloud Automation',
                    instructor: 'Mohamed Jama',
                    link: '#'
                }
            ];
            events = await CalendarEvent.insertMany(defaults);
        }

        res.status(200).json({ success: true, data: events });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a calendar event / reminder
// @route   POST /api/calendar/events
// @access  Private
export const createCalendarEvent = async (req, res) => {
    try {
        const { title, type, date, time, course, instructor, link } = req.body;
        const event = await CalendarEvent.create({
            studentId: req.user._id,
            title,
            type: type || "custom",
            date,
            time: time || "12:00 PM",
            course: course || "General",
            instructor: instructor || "Self",
            link: link || "#",
        });
        res.status(201).json({ success: true, data: event });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete calendar event
// @route   DELETE /api/calendar/events/:id
// @access  Private
export const deleteCalendarEvent = async (req, res) => {
    try {
        const event = await CalendarEvent.findOneAndDelete({ _id: req.params.id, studentId: req.user._id });
        if (!event) return res.status(404).json({ message: "Event not found" });
        res.status(200).json({ success: true, message: "Event deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
