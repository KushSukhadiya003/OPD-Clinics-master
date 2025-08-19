const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    chatName: { type: String, trim: true },
    isGroupChat: { type: Boolean, defualt: false },
    users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "auth",
      },
    ],
    groupAdmin: { type: mongoose.Schema.Types.ObjectId, ref: "auth" },
    latestMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
  },
  {
    versionKeys: false,
    timeStamps: true,
  }
);

const Chat = mongoose.model("Chat", chatSchema);

module.exports = Chat;

