const express = require('express');
const { searchUsers, ViewAuth, accessChat, fetchChats, sendMessage, allMessages } = require('../../controllers/Chat/chatController');
const authMiddleware = require('../../middleware/authMiddelware');
const router = express.Router();

// Apply auth middleware to all chat routes
router.use(authMiddleware);

// Route to search for users
router.get('/search', searchUsers);

// Route to view auth data
router.get('/ViewAuth', ViewAuth);

// Route to access or create one-on-one chat
router.post('/', accessChat);

// Route to fetch all chats for a user
router.get('/', fetchChats);

// Route to send a message
router.post('/message', sendMessage);

// Route to get all messages for a specific chat
router.get('/message/:chatId', allMessages);

module.exports = router;  // Export the router, not an