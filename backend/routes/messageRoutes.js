import express from "express";
import { 
    getConversations, 
    getMessagesByChatId, 
    sendMessage, 
    markAsRead 
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/conversations", protect, getConversations);
router.get("/:chatId", protect, getMessagesByChatId);
router.post("/", protect, sendMessage);
router.put("/:chatId/read", protect, markAsRead);

export default router;
