import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema({
    instructorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    course: {
        type: String,
        required: true
    },
    size: {
        type: String,
        default: '2.5 MB'
    },
    type: {
        type: String,
        default: 'PDF'
    },
    downloadsCount: {
        type: Number,
        default: 0
    },
    fileUrl: {
        type: String,
        default: ''
    }
}, { timestamps: true });

const Resource = mongoose.model('Resource', resourceSchema);
export default Resource;
