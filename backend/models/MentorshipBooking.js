import mongoose from 'mongoose';

const mentorshipBookingSchema = new mongoose.Schema({
    instructorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    studentName: {
        type: String,
        required: true
    },
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    topic: {
        type: String,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
        default: 'Pending'
    },
    meetingLink: {
        type: String,
        default: ''
    }
}, { timestamps: true });

const MentorshipBooking = mongoose.model('MentorshipBooking', mentorshipBookingSchema);
export default MentorshipBooking;
