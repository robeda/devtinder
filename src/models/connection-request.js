const mongoose = require('mongoose');
const connectionRequestSchema = new mongoose.Schema(
    {
    fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"User"
    },
    toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"User"
    },
    status: {
        type:String,
        required:true,
        enum: {
            values:["ignored","interested","accepted","rejected"],
            message:`{VALUE} is incorrect status type`
        }
    }

},{timestamps:true});
// connectionRequestSchema.find({fromUserId:1, toUserId:1})

connectionRequestSchema.pre('save', function (next) {
 const ConnectionRequest = this;

 if(ConnectionRequest.fromUserId.equals(ConnectionRequest.toUserId)){
    throw new Error("Cannot send connection request to yourself")
 }

})

const  ConnectionRequest = mongoose.model(
    "ConnectionRequest",
     connectionRequestSchema
)

module.exports = ConnectionRequest;