require("dotenv").config();
const express = require("express");
const app = express();
const connectDB = require("./config/database.js");
const cookieParser = require("cookie-parser");
const cors = require("cors");
console.log('MONGODB_URI loaded:', !!process.env.MONGODB_URI);
app.use(cookieParser());
app.use(express.json({ limit: "10kb" }));
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:4200",
  credentials: true,
}));
const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");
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
  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? "Internal server error" : err.message,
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
