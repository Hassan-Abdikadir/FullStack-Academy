import Resource from '../models/Resource.js';

// @desc    Get instructor course resources
// @route   GET /api/instructors/resources
// @access  Private (Instructor)
export const getMyResources = async (req, res) => {
    try {
        let resources = await Resource.find({ instructorId: req.user._id }).sort({ createdAt: -1 });

        // Seed default resources if empty
        if (resources.length === 0) {
            const seedResources = [
                {
                    instructorId: req.user._id,
                    name: 'React 19 Hooks & Architecture Cheat Sheet (PDF)',
                    course: 'Full-Stack MERN Architecture',
                    size: '2.4 MB',
                    type: 'PDF',
                    downloadsCount: 340
                },
                {
                    instructorId: req.user._id,
                    name: 'Complete MERN Source Code Starter Pack (ZIP)',
                    course: 'Full-Stack MERN Architecture',
                    size: '14.8 MB',
                    type: 'ZIP',
                    downloadsCount: 512
                },
                {
                    instructorId: req.user._id,
                    name: 'Python Neural Networks Math Formulas (PDF)',
                    course: 'AI & Neural Networks',
                    size: '4.1 MB',
                    type: 'PDF',
                    downloadsCount: 189
                }
            ];
            resources = await Resource.insertMany(seedResources);
        }

        res.status(200).json({ success: true, data: resources });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Upload / create course resource
// @route   POST /api/instructors/resources
// @access  Private (Instructor)
export const createResource = async (req, res) => {
    try {
        const { name, course, size, type, fileUrl } = req.body;
        const resource = await Resource.create({
            instructorId: req.user._id,
            name,
            course: course || 'General Course',
            size: size || '2.0 MB',
            type: type || 'PDF',
            fileUrl: fileUrl || ''
        });

        res.status(201).json({ success: true, data: resource });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete course resource
// @route   DELETE /api/instructors/resources/:id
// @access  Private (Instructor)
export const deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findOneAndDelete({ _id: req.params.id, instructorId: req.user._id });
        if (!resource) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }
        res.status(200).json({ success: true, message: 'Resource deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
