const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        validate(value) {
            if(!validator.isEmail(value)){
                throw new Error("Invalid email address");
            }

        }
    },
    password: {
        type: String,
        required: true
    },
    age: {
        type: Number,
    },
    gender: {
        type: String,
    },
    about:{
        type: String,
        default:"I am a new user"
    },
    skills:{
        type: [String],
        default: []
    }
    
},{timestamps: true});
userSchema.methods.getJWT = async function(){
    const user = this;
    const token = await jwt.sign({_id:user._id.toString()},"DEV@Tinder");
    return token;
}
userSchema.methods.validatePassword = function(password){
    const ispasswordValid =  bcrypt.compare(password, this.password);
    return ispasswordValid;
}
const User = mongoose.model('User', userSchema);
module.exports = User;