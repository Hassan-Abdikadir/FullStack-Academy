import Note from "../models/Note.js";

// @desc    Get all notes for authenticated user
// @route   GET /api/notes
// @access  Private
export const getMyNotes = async (req, res) => {
    try {
        const notes = await Note.find({ studentId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: notes });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private
export const createNote = async (req, res) => {
    try {
        const { title, course, category, content, tags } = req.body;
        const newNote = await Note.create({
            studentId: req.user._id,
            title: title || "Untitled Note",
            course: course || "General Studies",
            category: category || "General",
            content: content || "",
            tags: Array.isArray(tags) ? tags : (tags ? tags.split(",").map(t => t.trim()) : []),
        });
        res.status(201).json({ success: true, data: newNote });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private
export const updateNote = async (req, res) => {
    try {
        const { title, course, category, content, tags } = req.body;
        const note = await Note.findOne({ _id: req.params.id, studentId: req.user._id });
        if (!note) return res.status(404).json({ message: "Note not found" });

        if (title !== undefined) note.title = title;
        if (course !== undefined) note.course = course;
        if (category !== undefined) note.category = category;
        if (content !== undefined) note.content = content;
        if (tags !== undefined) note.tags = Array.isArray(tags) ? tags : tags.split(",").map(t => t.trim());

        await note.save();
        res.status(200).json({ success: true, data: note });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
export const deleteNote = async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({ _id: req.params.id, studentId: req.user._id });
        if (!note) return res.status(404).json({ message: "Note not found" });
        res.status(200).json({ success: true, message: "Note deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
