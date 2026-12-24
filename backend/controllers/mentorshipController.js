import MentorshipBooking from '../models/MentorshipBooking.js';

// @desc    Get instructor mentorship bookings
// @route   GET /api/instructors/office-hours
// @access  Private (Instructor)
export const getMyBookings = async (req, res) => {
    try {
        let bookings = await MentorshipBooking.find({ instructorId: req.user._id }).sort({ createdAt: -1 });

        // Seed default bookings if empty
        if (bookings.length === 0) {
            const seedBookings = [
                {
                    instructorId: req.user._id,
                    studentName: 'Farhan Omar',
                    topic: 'MERN Stack Capstone Code Review',
                    time: 'Today, 4:00 PM - 4:30 PM',
                    status: 'Confirmed',
                    meetingLink: 'https://meet.google.com/abc-defg-hij'
                },
                {
                    instructorId: req.user._id,
                    studentName: 'Amina Khalid',
                    topic: 'Python Algorithm Debugging',
                    time: 'Tomorrow, 2:00 PM - 2:30 PM',
                    status: 'Pending'
                }
            ];
            bookings = await MentorshipBooking.insertMany(seedBookings);
        }

        res.status(200).json({ success: true, data: bookings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create new mentorship slot / booking
// @route   POST /api/instructors/office-hours
// @access  Private (Instructor)
export const createBooking = async (req, res) => {
    try {
        const { studentName, topic, time } = req.body;
        const booking = await MentorshipBooking.create({
            instructorId: req.user._id,
            studentName: studentName || 'Student',
            topic: topic || 'Mentorship Discussion',
            time: time || 'Tomorrow, 3:00 PM',
            status: 'Pending'
        });

        res.status(201).json({ success: true, data: booking });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Confirm or update mentorship booking status
// @route   PUT /api/instructors/office-hours/:id
// @access  Private (Instructor)
export const updateBookingStatus = async (req, res) => {
    try {
        const booking = await MentorshipBooking.findOne({ _id: req.params.id, instructorId: req.user._id });
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        booking.status = req.body.status || 'Confirmed';
        if (req.body.meetingLink) {
            booking.meetingLink = req.body.meetingLink;
        }
        await booking.save();

        res.status(200).json({ success: true, data: booking });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
