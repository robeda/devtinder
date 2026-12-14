const express = require("express");
const app = express();
const User = require("./models/user");
const connectDB = require("./config/database.js");
app.use(express.json());
app.post("/signup", async (req, res) => {
  const user = new User(req.body);
  try {
    await user.save();
    res.status(200).send("User created successfully");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/getData", async (req, res) => {
  try {
    const user = await User.find({email:req.body.email});
     res.send(user);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});
app.get("/allUsers", async (req, res) => {
  try {
    const user = await User.find({});
     res.send(user);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});
app.delete("/users", async (req, res) => {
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
    const update_list = [ "password", "age", "gender", "about", "skills"];
    const isUpdateValid = Object.keys(data).every((key) => {
      return update_list.includes(key);
    });
    console.log("isUpdateValid:", isUpdateValid);
    if(!isUpdateValid){
         throw new Error("Invalid update fields");
    }
    const user = await User.findByIdAndUpdate({_id: userId}, data,
        { returnDocument: "after",
          runValidators:true
        });
     res.send(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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