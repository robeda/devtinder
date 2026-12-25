const validator = require('validator');
const invalidRequest = (message) => Object.assign(new Error(message), { statusCode: 400 });
const validateSignupData = (req) => {
    const { firstName, lastName, email, password } = req.body || {};
    if(typeof firstName !== "string" || !firstName.trim() || typeof lastName !== "string" || !lastName.trim()){
        throw invalidRequest("First name and last name are required");
    }
    else if(typeof email !== "string" || !validator.isEmail(email)){
        throw invalidRequest("Valid email is required");
    }
    else if(typeof password !== "string" || !validator.isStrongPassword(password)){
        throw invalidRequest("Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one symbol");
    }
}
const validateEditProfileData = (req) =>{
    const allowedFields = ["firstName","lastName","age", "about", "skills","gender","photoUrl"];
    const body = req.body || {};
    const fields = Object.keys(body);
    if (fields.length === 0 || !fields.every((key) => allowedFields.includes(key))) {
        return false;
    }
    if (body.age !== undefined && (!Number.isInteger(body.age) || body.age < 18 || body.age > 120)) {
        return false;
    }
    if (body.about !== undefined && typeof body.about !== "string") {
        return false;
    }
    if (body.skills !== undefined && (!Array.isArray(body.skills) || !body.skills.every((skill) => typeof skill === "string"))) {
        return false;
    }
    return true;
}
module.exports = { validateSignupData,
     validateEditProfileData};