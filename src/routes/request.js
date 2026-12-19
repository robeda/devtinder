const express = require("express");
const reqRouter = express.Router();
const { userAuth } = require("./../middleware/auth.js");
const ConnectionRequest = require("./../models/connection-request");
const User = require("./../models/user.js")


reqRouter.post("/request/send/:status/:toUserId",
    userAuth,
    async (req, res) =>{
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
            res.status(400).send("Eerror: " + err.message);
        }
    }
)
module.exports = reqRouter;
