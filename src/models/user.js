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
        required: true,
        select: false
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
    },
    photoUrl:{
        type:String,
    }
    
},{timestamps: true});
userSchema.methods.getJWT = async function(){
    const user = this;
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is required");
    }
    return jwt.sign({_id:user._id.toString()}, secret, { expiresIn: "8h" });
}
userSchema.methods.validatePassword = function(password){
    return bcrypt.compare(password, this.password);
}
const User = mongoose.model('User', userSchema);
module.exports = User;