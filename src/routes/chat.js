const express = require("express");
const mongoose = require("mongoose");
const chatRouter = express.Router();
const { userAuth } = require("../middleware/auth");
const Chat = require("../models/chat");
const { areConnected, getChatKey } = require("../utils/chat");

chatRouter.get("/chat/:targetUserId", userAuth, async (req, res, next) => {
  try {
    const { targetUserId } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(targetUserId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    if (userId.equals(targetUserId)) {
      return res.status(400).json({ message: "You cannot chat with yourself" });
    }
    if (!(await areConnected(userId, targetUserId))) {
      return res.status(403).json({ message: "Chat is only available to connections" });
    }

    const chat = await Chat.findOne({
      participantKey: getChatKey(userId, targetUserId) 
    }).populate({
      path: "messages.senderId",
      select: "firstName lastName photoUrl",
    });

    res.json({ messages: chat?.messages || [] });
  } catch (err) {
    next(err);
  }
});

module.exports = chatRouter;
