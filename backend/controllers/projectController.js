import Project from "../models/Project.js";

// @desc    Get student projects
// @route   GET /api/projects
// @access  Private
export const getMyProjects = async (req, res) => {
    try {
        let projects = await Project.find({ studentId: req.user._id }).sort({ createdAt: -1 });

        if (projects.length === 0) {
            const defaults = [
                {
                    studentId: req.user._id,
                    title: 'AI SaaS Landing Page',
                    course: 'Advanced UI/UX Design',
                    repoUrl: 'https://github.com',
                    stars: 4,
                    status: 'Reviewed'
                },
                {
                    studentId: req.user._id,
                    title: 'E-Commerce Microservices API',
                    course: 'Node.js Backend Systems',
                    repoUrl: 'https://github.com',
                    stars: 5,
                    status: 'Approved'
                }
            ];
            projects = await Project.insertMany(defaults);
        }

        res.status(200).json({ success: true, data: projects });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res) => {
    try {
        const { title, course, repoUrl } = req.body;
        const project = await Project.create({
            studentId: req.user._id,
            title,
            course: course || "Self Project",
            repoUrl,
            stars: 5,
            status: "Pending Review",
        });
        res.status(201).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({ _id: req.params.id, studentId: req.user._id });
        if (!project) return res.status(404).json({ message: "Project not found" });
        res.status(200).json({ success: true, message: "Project removed" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
