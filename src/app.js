require("dotenv").config();
const express = require("express");
const http = require("http");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const app = express();
const server = http.createServer(app);
const connectDB = require("./config/database.js");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const User = require("./models/user");
const Chat = require("./models/chat");
const { areConnected, getChatKey, getChatRoomId } = require("./utils/chat");

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://3.83.92.199",
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
   credentials: true,
  methods: ['GET', 'POST', 'PUT','PATCH', 'DELETE', 'OPTIONS']
}));

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

io.use(async (socket, next) => {
  const cookieHeader = socket.handshake.headers.cookie || "";
  const tokenCookie = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("token="));
  let token;
  try {
    token = tokenCookie && decodeURIComponent(tokenCookie.slice(6));
  } catch (err) {
    return next(new Error("Invalid or expired authentication"));
  }
  if (!token) {
    return next(new Error("Authentication required"));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(new Error("Invalid or expired authentication"));
  }

  try {
    const user = await User.findById(decoded._id);
    if (!user) {
      return next(new Error("Unauthorized"));
    }

    socket.data.userId = user._id.toString();
    return next();
  } catch (err) {
    console.error("Unable to authenticate socket connection", err);
    return next(new Error("Unable to authenticate socket connection"));
  }
});

io.on("connection", (socket) => {
  socket.on("joinChat", async (payload = {}, acknowledge) => {
    const reply = typeof acknowledge === "function" ? acknowledge : () => {};
    const targetUserId = payload?.targetUserId;

    try {
      if (
        !mongoose.isValidObjectId(targetUserId) ||
        new mongoose.Types.ObjectId(socket.data.userId).equals(targetUserId)
      ) {
        return reply({ success: false, message: "Invalid chat participant" });
      }
      if (!(await areConnected(socket.data.userId, targetUserId))) {
        return reply({ success: false, message: "Chat is only available to connections" });
      }

      await socket.join(getChatRoomId(socket.data.userId, targetUserId));
      return reply({ success: true });
    } catch (err) {
      console.error("Unable to join chat room", err);
      return reply({ success: false, message: "Unable to join this conversation" });
    }
  });

  socket.on("sendMessage", async (payload = {}, acknowledge) => {
    const reply = typeof acknowledge === "function" ? acknowledge : () => {};
    const targetUserId = payload?.targetUserId;
    const text = payload?.text;

    try {
      if (
        !mongoose.isValidObjectId(targetUserId) ||
        new mongoose.Types.ObjectId(socket.data.userId).equals(targetUserId)
      ) {
        return reply({ success: false, message: "Invalid chat participant" });
      }
      if (typeof text !== "string" || !text.trim() || text.trim().length > 2000) {
        return reply({ success: false, message: "Messages must be between 1 and 2000 characters" });
      }
      if (!(await areConnected(socket.data.userId, targetUserId))) {
        return reply({ success: false, message: "Chat is only available to connections" });
      }
      const chat = await Chat.findOneAndUpdate(
  {
    participantKey: getChatKey(
      socket.data.userId,
      targetUserId
    ),
  },
  {
    $setOnInsert: {
      participants: [
        socket.data.userId,
        targetUserId,
      ],
    },
    $push: {
      messages: {
        senderId: socket.data.userId,
        text: text.trim(),
      },
    },
  },
  {
    returnDocument: "after",
    upsert: true,
    runValidators: true,
  }
);


await chat.populate({
  path: "messages.senderId",
  select: "firstName lastName photoUrl",
});

// Get the latest message
const message = chat.messages[chat.messages.length - 1];

const messageData = {
  _id: message._id.toString(),
  senderId: message.senderId,
  text: message.text,
  createdAt: message.createdAt,
};
const roomId = getChatRoomId(socket.data.userId, targetUserId);
socket.emit("messageReceived", messageData);
socket.to(roomId).emit("messageReceived", messageData);
      return reply({ success: true, message: messageData });
    } catch (err) {
      console.error("Unable to save chat message", err);
      return reply({ success: false, message: "Unable to send your message" });
    }
  });
});

app.use(cookieParser());
app.use(express.json({ limit: "10kb" }));

const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");
const chatRouter = require("./routes/chat");
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DevTinder backend is running"
  });
});
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy"
  });
});
app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);
app.use("/", chatRouter);

app.use((err, req, res, next) => {
  const statusCode = err.status || err.statusCode ||
    (err.code === 11000 ? 409 : ["ValidationError", "CastError"].includes(err.name) ? 400 : 500);
  if (statusCode >= 500) {
    console.error(err);
  }
  const message = err.code === 11000
    ? "An account with this email address already exists"
    : statusCode >= 500
      ? "Internal server error"
      : err.message;
  res.status(statusCode).json({
    success: false,
    message,
  });
});

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required");
}
connectDB()
  .then(() => {
    const port = process.env.PORT || 3000;
    server.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });
