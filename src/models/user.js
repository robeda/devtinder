const mongoose = require('mongoose');
const validator = require('validator');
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
        validate(value){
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
        required: true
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
const User = mongoose.model('User', userSchema);
module.exports = User;