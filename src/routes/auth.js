const routerAuth = require('express').Router();
const bcrypt = require('bcrypt');
const { validateSignupData } = require("./../utils/validation.js");
const User = require("./../models/user");
const {userAuth} = require("./../middleware/auth.js")

routerAuth.post("/signup", async (req, res, next) => {
  const { firstName, lastName, email, password, about,skills,age} = req.body;
  validateSignupData(req);
  const user = new User({
    firstName: firstName,
    lastName: lastName,
    email: email,
    about:about,
    skills:skills,
    age:age,
    password: await bcrypt.hash(password, 10),
  });
  try {
    await user.save();
    res.status(200).send("User created successfully");
  } catch (err) {
    next(err);
  }
});
routerAuth.post("/login", async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email: email });
    const isPasswordValid = await user.validatePassword(password);
    if (isPasswordValid) {
     const token = await user.getJWT();
     res.cookie("token",token,{
      expires:new Date(Date.now() + 8 * 36000000)
     });
     res.status(200).json({ message: "Login successful", token: token });
    }
    else {
        return next(new Error("Invalid email or password"));
    }
    
  } catch (err) {
    next(err);
  }
routerAuth.use((err, req, res, next) => {
  console.error(err.message);

  res.status(err.statusCode || 400).json({
    success: false,
    message: err.message,
  });
});
});
routerAuth.post("/logout",(req,res)=>{
  res.cookie("token",null, {expiresIn:new Date(Date.now())});
  res.send("Logout sucessful!!");
})
routerAuth.post('/forgotPassword',userAuth,async (req,res,next)=>{
    try {
        const {email,newpassword} = req.body;
        const user = await User.findOne({email});
        if(!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }
      const hashedPassword =  await bcrypt.hash(newpassword, 10)
      user.password = hashedPassword;
     await user.save()
      res.json("message:New password saved successfuly")
    }
    catch (err) {
        next(err)
    }


})
module.exports = routerAuth;