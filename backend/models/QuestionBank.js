import mongoose from 'mongoose';

const questionBankSchema = new mongoose.Schema({
    instructorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    questionText: {
        type: String,
        required: true
    },
    category: {
        type: String,
        default: 'General'
    },
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        default: 'Medium'
    },
    type: {
        type: String,
        default: 'Multiple Choice'
    },
    options: [{
        type: String,
        required: true
    }],
    correctIndex: {
        type: Number,
        default: 0
    },
    course: {
        type: String,
        default: 'General'
    }
}, { timestamps: true });

const QuestionBank = mongoose.model('QuestionBank', questionBankSchema);
export default QuestionBank;
