import StudyRoom from "../models/StudyRoom.js";

// @desc    Get active study rooms
// @route   GET /api/study-rooms
// @access  Private
export const getStudyRooms = async (req, res) => {
    try {
        let rooms = await StudyRoom.find({ status: "Live" }).populate("createdBy", "fullName avatar");
        
        if (rooms.length === 0) {
            const defaults = [
                {
                    title: 'React Masters Lounge',
                    topic: 'Hooks & Context',
                    status: 'Live',
                    members: [req.user._id],
                },
                {
                    title: 'Fullstack Exam Prep Crew',
                    topic: 'Database Normalization',
                    status: 'Live',
                    members: [req.user._id],
                }
            ];
            rooms = await StudyRoom.insertMany(defaults);
        }

        res.status(200).json({ success: true, data: rooms });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create study room
// @route   POST /api/study-rooms
// @access  Private
export const createStudyRoom = async (req, res) => {
    try {
        const { title, topic } = req.body;
        const room = await StudyRoom.create({
            title,
            topic,
            createdBy: req.user._id,
            members: [req.user._id],
            status: "Live",
        });
        res.status(201).json({ success: true, data: room });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Join study room
// @route   POST /api/study-rooms/:id/join
// @access  Private
export const joinStudyRoom = async (req, res) => {
    try {
        const room = await StudyRoom.findById(req.params.id);
        if (!room) return res.status(404).json({ message: "Study room not found" });

        if (!room.members.includes(req.user._id)) {
            room.members.push(req.user._id);
            await room.save();
        }

        res.status(200).json({ success: true, message: `Joined room ${room.title}`, data: room });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
