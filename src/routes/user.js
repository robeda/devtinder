const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("./../middleware/auth.js");
const ConnectionRequest = require("./../models/connection-request.js");
const User = require("./../models/user.js");
const USER_SAFE_DATA = "firstName lastName age gender about skills photoUrl";

userRouter.get("/user/feed", userAuth, async (req, res, next) => {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({ message: "Page must be positive and limit must be between 1 and 50" });
    }

    const userId = req.user._id;
    const requests = await ConnectionRequest.find({
      $or: [{ fromUserId: userId }, { toUserId: userId }],
    }).select("fromUserId toUserId");
    const excludedIds = new Set([userId.toString()]);
    requests.forEach(({ fromUserId, toUserId }) => {
      excludedIds.add(fromUserId.toString());
      excludedIds.add(toUserId.toString());
    });

    const users = await User.find({ _id: { $nin: [...excludedIds] } })
      .select(USER_SAFE_DATA)
      .sort({ _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.json({ data: users, page, limit });
  } catch (err) {
    next(err);
  }
});

userRouter.get("/user/requests/received", userAuth, async (req, res, next) => {
  try {
    const loggedInUser = req.user;
    const connectionRequests = await ConnectionRequest.find({
      toUserId: loggedInUser._id,
      status: "interested",
    }).populate("fromUserId", USER_SAFE_DATA);
    res.status(200).json({
      message: "Data fetched successfully",
      data: connectionRequests,
    });
  } catch (err) {
    next(err);
  }
});
userRouter.get("/user/connections", userAuth, async (req, res, next) => {
  try {
    const loggedInUser = req.user;
    const connectionRequests = await ConnectionRequest.find({
      $or: [
        { toUserId: loggedInUser._id, status: "accepted" },
        { fromUserId: loggedInUser._id, status: "accepted" },
      ],
    })
      .populate("fromUserId", USER_SAFE_DATA)
      .populate("toUserId", USER_SAFE_DATA);
    const data = connectionRequests.map((row) => {
      if (row.fromUserId._id.toString() === loggedInUser._id.toString()) {
        return row.toUserId;
      }
      return row.fromUserId;
    });
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

module.exports = userRouter;
