const authModel = require('../../models/auth/authModel');
const Chat = require('../../models/Chat/chat');
const MessageModel = require('../../models/Chat/message'); // Uncomment and fix the path
require('dotenv').config();

async function searchUsers(searchQuery, userId) {
    try {
        const keyword = searchQuery
            ? {
                $or: [
                    { name: { $regex: searchQuery, $options: "i" } },
                    { email: { $regex: searchQuery, $options: "i" } },
                    { phoneNumber: { $regex: searchQuery, $options: "i" } },
                    { type: { $regex: searchQuery, $options: "i" } },
                ],
            }
            : {};

        const users = await authModel.find(keyword).find({ _id: { $ne: userId } });

        if (users.length === 0) {
            return {
                success: false,
                message: "No users found matching your search criteria.",
                status: 404,
            };
        }

        return {
            success: true,
            message: "Users retrieved successfully",
            users: users,
            status: 200,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}


// ======= View All Auth Data =======
async function ViewAuth() {
    try {
        // Fetch paginated data
        const data = await authModel.find();
        return {
            message: "DATA RETRIEVED SUCCESSFULLY",
            status: 200,
            success: true,
            AuthData: data,
        };

    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function accessChat(userId, currentUserId) {
    try {
        // Validate the user IDs
        if (!userId || !currentUserId) {
            return {
                message: "Invalid user IDs",
                success: false,
                status: 400
            };
        }

        let isChat = await Chat.find({
            isGroupChat: false,
            $and: [
                { users: { $elemMatch: { $eq: currentUserId } } },
                { users: { $elemMatch: { $eq: userId } } },
            ],
        })
        .populate("users", "-password")
        .populate("latestMessage");

        isChat = await authModel.populate(isChat, {
            path: "latestMessage.sender",
            select: "name pic email",
        });

        if (isChat.length > 0) {
            return {
                success: true,
                chat: isChat[0],
                status: 200
            };
        }

        // Verify both users exist before creating chat
        const [user1, user2] = await Promise.all([
            authModel.findById(currentUserId),
            authModel.findById(userId)
        ]);

        if (!user1 || !user2) {
            return {
                message: "One or both users not found",
                success: false,
                status: 404
            };
        }

        const chatData = {
            chatName: "sender",
            isGroupChat: false,
            users: [currentUserId, userId],
        };

        const createdChat = await Chat.create(chatData);
        const fullChat = await Chat.findOne({ _id: createdChat._id })
            .populate("users", "-password");

        return {
            success: true,
            chat: fullChat,
            status: 200
        };
    } catch (error) {
        console.error('Error in accessChat:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function fetchChats(userId) {
    try {
        const chats = await Chat.find({ users: { $elemMatch: { $eq: userId } } })
            .populate("users", "-password")
            .populate("groupAdmin", "-password")
            .populate("latestMessage")
            .sort({ updatedAt: -1 });

        const populatedChats = await authModel.populate(chats, {
            path: "latestMessage.sender",
            select: "name pic email",
        });

        return {
            success: true,
            chats: populatedChats,
            status: 200
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function sendMessage(userId, chatId, content) {
    try {
        const newMessage = {
            sender: userId,
            content: content,
            chat: chatId,
        };

        let message = await MessageModel.create(newMessage);
        
        message = await message.populate([
            { path: "sender", select: "name pic" },
            { path: "chat" }
        ]);

        message = await authModel.populate(message, {
            path: "chat.users",
            select: "name pic email",
        });

        // Update latest message in chat
        await Chat.findByIdAndUpdate(chatId, {
            latestMessage: message,
        });

        return {
            success: true,
            message: "Message sent successfully",
            data: message,
            status: 200
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

async function getAllMessages(chatId) {
    try {
        const messages = await MessageModel.find({ chat: chatId })
            .populate("sender", "name pic email")
            .populate("chat");

        return {
            success: true,
            message: "Messages retrieved successfully",
            data: messages,
            status: 200
        };
    } catch (error) {
        console.error('Error:', error);
        return {
            message: "Internal Server Error",
            success: false,
            status: 500,
        };
    }
}

module.exports = { searchUsers, accessChat, ViewAuth,fetchChats, sendMessage, getAllMessages };
// module.exports = { searchUsers, ViewAuth };