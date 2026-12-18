const express = require("express");
const reqAuth = express.Router();
const { userAuth } = require("./../middleware/auth.js");
const User = require("./../models/user");

reqAuth.get("/getData", userAuth, async (req, res, next) => {
  try {
    const user = await User.find({ email: req.body.email });
    res.send(user);
  } catch (err) {
    next(err);
  }
});

reqAuth.get("/allUsers", userAuth, async (req, res, next) => {
  try {
    const user = await User.find({});
    res.send(user);
  } catch (err) {
    next(err);
  }
});

reqAuth.delete("/users", userAuth, async (req, res, next) => {
  const userId = req.body.userId;
  try {
    const user = await User.findByIdAndDelete(userId);
    res.send(user);
  } catch (err) {
    next(err);
  }
});

reqAuth.patch("/users/:userId", async (req, res, next) => {
  const userId = req?.params?.userId;
  const data = req.body;
  try {
    const update_list = ["password", "age", "gender", "about", "skills"];
    const isUpdateValid = Object.keys(data).every((key) => {
      return update_list.includes(key);
    });
    console.log("isUpdateValid:", isUpdateValid);
    if (!isUpdateValid) {
      throw new Error("Invalid update fields");
    }
    const user = await User.findByIdAndUpdate({ _id: userId }, data, {
      returnDocument: "after",
      runValidators: true,
    });
    res.send(user);
  } catch (err) {
    next(err);
  }
});
reqAuth.use((err, req, res, next) => {
  console.error(err.message);

  res.status(err.statusCode || 400).json({
    success: false,
    message: err.message,
  });
});
module.exports = reqAuth;
