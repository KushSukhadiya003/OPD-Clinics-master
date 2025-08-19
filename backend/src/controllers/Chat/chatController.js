const chatService = require('../../services/Chat/chatServices');
const Chat = require('../../models/Chat/chat');
const User = require('../../models/auth/authModel');
const MessageModel = require('../../models/Chat/message');

exports.searchUsers = async (req, res) => {
    try {
        const searchQuery = req.query.search || '';
        const userId = req.user._id; // Get from authenticated user
        const result = await chatService.searchUsers(searchQuery, userId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false,
        });
    }
};

//   ======= View All Auth Data =======
  exports.ViewAuth = async (req, res) => {
      try {
          const result = await chatService.ViewAuth();
          return res.status(result.status).json(result);
      } catch (error) {
          console.error(error);
          return res.status(500).json({
              message: "Internal Server Error",
              success: false,
          });
      }
  }

  
 // responsible to create or fetch one-on-one chat
exports.accessChat = async (req, res) => {
    const { userId } = req.body;
    if (!userId) {
        return res.status(400).json({
            message: "UserId parameter not sent with request",
            success: false
        });
    }

    try {
        const result = await chatService.accessChat(userId, req.user._id);
        return res.status(200).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false
        });
    }
};

exports.fetchChats = async (req, res) => {
    try {
        const result = await chatService.fetchChats(req.user._id);
        return res.status(200).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false
        });
    }
};

exports.sendMessage = async (req, res) => {
    const { chatId, content } = req.body;

    if (!chatId || !content) {
        return res.status(400).json({
            success: false,
            message: "Please provide chatId and content"
        });
    }

    try {
        const result = await chatService.sendMessage(req.user._id, chatId, content);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false
        });
    }
};

exports.allMessages = async (req, res) => {
    try {
        const result = await chatService.getAllMessages(req.params.chatId);
        return res.status(result.status).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
            success: false
        });
    }
};