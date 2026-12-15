const express = require("express");
const app = express();
const User = require("./models/user");
const connectDB = require("./config/database.js");
const { validateSignupData } = require("./utils/validation.js");
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const { userAuth } = require("./middleware/auth.js");
app.use(cookieParser());
app.use(express.json());
app.post("/signup", async (req, res, next) => {
  const { firstName, lastName, email, password } = req.body;
  validateSignupData(req);
  const user = new User({
    firstName: firstName,
    lastName: lastName,
    email: email,
    password: await bcrypt.hash(password, 10),
  });
  try {
    await user.save();
    res.status(200).send("User created successfully");
  } catch (err) {
    next(err);
  }
});
app.post("/login", async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email: email });
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (isPasswordValid) {
     const token = await jwt.sign({ _id: user._id },"DEV@Tinder");
     res.cookie("token",token);
     res.status(200).json({ message: "Login successful", token: token });
    }
    else {
        return next(new Error("Invalid email or password"));
    }
    
  } catch (err) {
    next(err);
  }
});

app.get("/profile", async (req, res, next) => {
    try{
    const cookies = req.cookies;
    const {token} = cookies;
    const decodedToken = await jwt.verify(token,"DEV@Tinder",{expiresIn: "7d"});
    const {_id} = decodedToken;
    const user = await User.findById(_id)
    res.status(200).send(user);
    }
    catch(err){
        next(err);
    }
});

app.get("/getData",userAuth, async (req, res) => {
  try {
    const user = await User.find({ email: req.body.email });
    res.send(user);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});

app.get("/allUsers",userAuth, async (req, res) => {
  try {
    const user = await User.find({});
    res.send(user);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});

app.delete("/users",userAuth, async (req, res) => {
  const userId = req.body.userId;
  try {
    const user = await User.findByIdAndDelete(userId);
    res.send(user);
  } catch (err) {
    res.status(500).json({ error: "Failed to delete user" });
  }
});

app.patch("/users/:userId", async (req, res) => {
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
    res.status(500).json({ Eror: err.message });
  }
});

app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(err.statusCode || 400).json({
    success: false,
    message: err.message,
  });
});

connectDB()
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(3000, () => {
      console.log("Server is running on port 3000");
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  });
