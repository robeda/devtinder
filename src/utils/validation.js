const validator = require('validator');
const validateSignupData = (req) => {
    const { firstName, lastName, email, password } = req.body;
    if(!firstName || !lastName){
        throw new Error("First name and last name are required");
    }
    else if(!email || !validator.isEmail(email)){
        throw new Error("Valid email is required");
    }
    else if(!password || !validator.isStrongPassword(password)){
        throw new Error("Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one symbol");

}

}
const validateEditProfileData = (req) =>{
const allowedFields = ["age","about","skills"];
console.log(req.body)
const isAllowed = Object.keys(req.body).every((key)=>{
   return allowedFields.includes(key)
})
return isAllowed;
}
module.exports = { validateSignupData,
     validateEditProfileData};