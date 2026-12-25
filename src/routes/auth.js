const routerAuth = require("express").Router();
const bcrypt = require("bcrypt");
const validator = require("validator");
const { validateSignupData } = require("./../utils/validation.js");
const User = require("./../models/user");
const { userAuth } = require("./../middleware/auth.js");

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 8 * 60 * 60 * 1000,
});

routerAuth.post("/signup", async (req, res) => {
  validateSignupData(req);

  const { firstName, lastName, email, password, about, skills, age, gender } = req.body;
  const user = new User({
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email,
    about,
    skills,
    age,
    gender,
    password: await bcrypt.hash(password, 10),
  });
  await user.save();

  res.status(201).json({
    message: "User created successfully",
    data: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  });
});

routerAuth.post("/login", async (req, res) => {
  console.log(req.body);
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }
try {
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );

  // const allUsers = await User.find().select("email");
  if (!user || !(await user.validatePassword(password))) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const token = await user.getJWT();
  res.cookie("token", token, cookieOptions());
  res.status(200).json({ message: "Login successful", user });
}
catch (err) {
    return res.status(400).json({ message: "Invalid email or password" });
}
});

routerAuth.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ message: "Logout successful" });
});

routerAuth.post("/forgotPassword", userAuth, async (req, res) => {
  const { newpassword } = req.body || {};
  if (
    typeof newpassword !== "string" ||
    !validator.isStrongPassword(newpassword)
  ) {
    return res
      .status(400)
      .json({ message: "A strong new password is required" });
  }

  req.user.password = await bcrypt.hash(newpassword, 10);
  await req.user.save();
  res.json({ message: "Password updated successfully" });
});

module.exports = routerAuth;
