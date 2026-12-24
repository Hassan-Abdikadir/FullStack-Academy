import Comment from "../models/Comment.js";

// @desc    Get comments for a specific blog
// @route   GET /api/comments/:blogId
// @access  Public
export const getCommentsByBlogId = async (req, res) => {
    try {
        const comments = await Comment.find({ blog: req.params.blogId }).sort({ timestamp: -1 });
        res.status(200).json({ success: true, count: comments.length, data: comments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Add a comment to a blog post
// @route   POST /api/comments
// @access  Public
export const addComment = async (req, res) => {
    try {
        const { blogId, user, content } = req.body;

        if (!blogId || !user || !content) {
            return res.status(400).json({ success: false, message: "Blog ID, user, and content are required" });
        }

        const comment = await Comment.create({
            blog: blogId,
            user,
            content,
        });

        res.status(201).json({ success: true, data: comment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Reply to an existing comment
// @route   POST /api/comments/:id/reply
// @access  Public
export const replyComment = async (req, res) => {
    try {
        const { user, content } = req.body;

        if (!user || !content) {
            return res.status(400).json({ success: false, message: "User and content are required" });
        }

        const comment = await Comment.findByIdAndUpdate(
            req.params.id,
            {
                $push: {
                    replies: {
                        user,
                        content,
                        timestamp: new Date(),
                    },
                },
            },
            { returnDocument: 'after' }
        );

        if (!comment) {
            return res.status(404).json({ success: false, message: "Comment not found" });
        }

        res.status(200).json({ success: true, data: comment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
