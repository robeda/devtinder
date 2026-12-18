const jwt = require("jsonwebtoken");
const User = require("./../models/user");
const userAuth = async(req,res, next)=>{
     try {
    const cookies = req.cookies;
    const {token} = cookies;
   
        const decodedToken = await jwt.verify(token, "DEV@Tinder");
        const {_id} = decodedToken;
        const user = await User.findById(_id);
        if(!user){
            return res.status(401).send("Unauthorized");
        }  
        req.user = user;
        next(); 
    } catch (err) {
        return res.status(401).send(err.message);
    }
    
    
}
module.exports = {userAuth};