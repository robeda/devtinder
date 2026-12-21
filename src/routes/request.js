const express = require("express");
const reqRouter = express.Router();
const { userAuth } = require("./../middleware/auth.js");
const ConnectionRequest = require("./../models/connection-request");
const User = require("./../models/user.js");

reqRouter.post("/request/send/:status/:toUserId",
    userAuth,
    async (req, res,next) =>{
        try {
            const fromUserId = req.user._id;
            const toUserId = req.params.toUserId;
            const status = req.params.status;
            const allowedStatus = ["interested","ignored"];
            if(!allowedStatus.includes(status)){
                return res.status(400).json({message:"Invalid status type" + status})
            }
            const toUser = await User.findById(toUserId);
            if(!toUser){
                return res.status(404).json({message:"User not found"});
            }
            //If there is an existing connection request 
            const existingConnectionRequest = await ConnectionRequest.findOne({
                $or: [{fromUserId,toUserId},
                    {fromUserId: toUserId, toUserId:fromUserId}
                ]
            })
          if(existingConnectionRequest) {
            return res.status(400).send({message:"Connection already exist"})
          }
            
            const connectionRequest = new ConnectionRequest({
                fromUserId,
                toUserId,
                status,
            })

            const data = await connectionRequest.save();
            
            res.json({
                message:"Connection Request Sent Successfully!",
                data,
            })
        }
        catch (err) {
            res.status(400).send("Error: " + err.message);
        }
    }
);
reqRouter.post("/request/review/:status/:requestId",
    userAuth,
    async (req,res) => {
        try {
            const loggedInUser = req.user;
            const {status, requestId} = req.params;

            const allowedStatus = ["accepted", "rejected"];
            if(!allowedStatus.includes(status)){
                return res.status(400).json({message: " Status not allowed!"})

            }
            console.log("Request ID:", requestId);
            console.log("Logged in user:", loggedInUser._id);
            const connectionRequest = await ConnectionRequest.findOne({
                _id:requestId,
                toUserId:loggedInUser._id.toString(),
                status: "interested",
            })
            console.log(requestId,loggedInUser._id,status,connectionRequest)
            if(!connectionRequest) {
                return res.status(404).json({messge: "Connection request not found"})
            }
            connectionRequest.status  = status;
            const data = await connectionRequest.save();
            res.json({message : "Connection Request" + status, data})
        }
        catch (err) {
            res.status(400).send("Error: " + err.message);
        }
    }
);
reqRouter.get("user/feed", userAuth, async (req,res) =>{
    try {
        //User should see all the user cards expecpt 
        //1. his own card
        //2. his connections
        //3. ignored people
        //4. already sent the connection request 
        

    }
    catch (err) {

    }
})

module.exports = reqRouter;
