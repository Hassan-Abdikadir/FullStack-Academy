import Message from "../models/Message.js";
import User from "../models/User.js";

// Helper to generate a consistent chatId for two users
const getChatId = (id1, id2) => [id1.toString(), id2.toString()].sort().join("_");

// @desc    Get all conversations for the logged-in user
// @route   GET /api/messages/conversations
// @access  Private
export const getConversations = async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Find latest message for each unique chatId involving this user
        const conversations = await Message.aggregate([
            { $match: { $or: [{ sender: userId }, { receiver: userId }] } },
            { $sort: { createdAt: -1 } },
            {
                $group: {
                    _id: "$chatId",
                    lastMessage: { $first: "$$ROOT" },
                }
            },
            { $sort: { "lastMessage.createdAt": -1 } }
        ]);

        // Populate the "other" user details
        const populated = await Promise.all(conversations.map(async (c) => {
            const otherId = c.lastMessage.sender.toString() === userId.toString() 
                ? c.lastMessage.receiver 
                : c.lastMessage.sender;
            
            const otherUser = await User.findById(otherId).select("fullName avatar role");
            return {
                chatId: c._id,
                lastMessage: c.lastMessage,
                otherUser
            };
        }));

        res.status(200).json({ success: true, data: populated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get messages for a specific conversation
// @route   GET /api/messages/:chatId
// @access  Private
export const getMessagesByChatId = async (req, res) => {
    try {
        const messages = await Message.find({ chatId: req.params.chatId })
            .populate("sender", "fullName avatar")
            .sort({ createdAt: 1 });
            
        res.status(200).json({ success: true, data: messages });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
    try {
        const { receiverId, content } = req.body;
        const senderId = req.user._id;

        if (!content) return res.status(400).json({ message: "Content is required" });

        const chatId = getChatId(senderId, receiverId);

        const message = await Message.create({
            sender: senderId,
            receiver: receiverId,
            content,
            chatId
        });

        const populated = await Message.findById(message._id).populate("sender", "fullName avatar");

        // Emit real-time message via Socket.io
        if (req.io) {
            // Room for this specific conversation
            req.io.to(chatId).emit("new_message", populated);
            // Personal room for the receiver to receive instant notification toast & badge update
            req.io.to(`user_${receiverId}`).emit("new_direct_message", { message: populated, chatId });
        }

        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark messages as read
// @route   PUT /api/messages/:chatId/read
// @access  Private
export const markAsRead = async (req, res) => {
    try {
        await Message.updateMany(
            { chatId: req.params.chatId, receiver: req.user._id, isRead: false },
            { isRead: true }
        );

        if (req.io) {
            req.io.to(req.params.chatId).emit("messages_read", { chatId: req.params.chatId, readBy: req.user._id });
        }

        res.status(200).json({ success: true, message: "Messages marked as read" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
