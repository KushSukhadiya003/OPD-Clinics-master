const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
    },
    content: { type: String, trim: true },
    chat: { type: mongoose.Schema.Types.ObjectId, ref: "Chat" },
  },
  {
    versionKeys: false,
    timeStamps: true,
  }
);

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;
