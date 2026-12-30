const ConnectionRequest = require("../models/connection-request");

const areConnected = (firstUserId, secondUserId) =>
  ConnectionRequest.exists({
    status: "accepted",
    $or: [
      { fromUserId: firstUserId, toUserId: secondUserId },
      { fromUserId: secondUserId, toUserId: firstUserId },
    ],
  });

const getChatKey = (firstUserId, secondUserId) =>
  [firstUserId.toString().toLowerCase(), secondUserId.toString().toLowerCase()]
    .sort()
    .join(":");

const getChatRoomId = (firstUserId, secondUserId) =>
  `chat:${getChatKey(firstUserId, secondUserId)}`;

module.exports = { areConnected, getChatKey, getChatRoomId };
