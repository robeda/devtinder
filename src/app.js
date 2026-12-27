require("dotenv").config();
const express = require("express");
const app = express();
const connectDB = require("./config/database.js");
const cookieParser = require("cookie-parser");
const cors = require("cors");
app.use(cors({
  origin: ['http://localhost:5173',
  "http://3.83.92.199"],
   credentials: true,
  methods: ['GET', 'POST', 'PUT','PATCH', 'DELETE', 'OPTIONS']
}));
app.use(cookieParser());
app.use(express.json({ limit: "10kb" }));

const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");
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
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });
