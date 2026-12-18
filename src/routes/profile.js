const express = require('express');
const profileAuth = express.Router();
const { userAuth } = require("./../middleware/auth.js");
const {validateEditProfileData} = require("./../utils/validation")

profileAuth.get('/profile',userAuth, async (req,res,next) =>{
    try {
        const user = req.user;
        res.status(200).send(user);
    }
    catch(err){
        next(err);
    }
});
profileAuth.patch('/profile/edit',userAuth, async (req,res,next) =>{
    try {
        if(!validateEditProfileData(req)){
            throw new Error("Invalid edit request");
        }
        const loggedInUser = req.user;
      
        Object.keys(req.body).forEach((key) => (loggedInUser[key] == req.body[key]))
        await loggedInUser.save();
        res.json({message:`${loggedInUser.firstName},your profile edited successfully`,
        data:loggedInUser
    });
    }
    catch(err){
        next(err);
    }
});

profileAuth.use((err, req, res, next) => {
  res.status(err.statusCode || 400).json({
    success: false,
    message: err.message,
  });
});
module.exports = profileAuth;