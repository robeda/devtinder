const express = require('express');
const profileAuth = express.Router();
const { userAuth } = require("./../middleware/auth.js");
const {validateEditProfileData} = require("./../utils/validation")

profileAuth.get('/profile/view',userAuth, async (req,res,next) =>{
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
            throw Object.assign(new Error("Invalid edit request"), { statusCode: 400 });
        }
        const loggedInUser = req.user;
      
        Object.assign(loggedInUser, req.body || {});
        await loggedInUser.save();
        res.json({message:`${loggedInUser.firstName}, your profile edited successfully`,
        data:loggedInUser
    });
    }
    catch(err){
        next(err);
    }
});

module.exports = profileAuth;