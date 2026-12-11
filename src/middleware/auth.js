const adminAuth = (req,res, next)=>{
      let token  = "xyz"
    if(token === "xyz"){
        // res.send("Welcome Admin!");
        next();
    } else {
        res.status(401).send("Unauthorized");
    }
    
}
const userAuth = (req,res, next)=>{
    let token  = "xyz"
    if(token === "xyz"){
        next();
    } else {
        res.status(401).send("Unauthorized");
    }
    
}
module.exports = {adminAuth,userAuth};