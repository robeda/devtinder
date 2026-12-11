const express = require('express');
const app = express();
const { adminAuth,userAuth } = require('./middleware/auth.js');
app.use("/admin",adminAuth)
app.use("/user",userAuth)
app.use("/admin/details",(req,res) => {
    try {
      res.send("Hello from the admin!");
    }
    catch(err){
        res.status(500).send("Internal Server Error");
    }
    
}
)
app.use("/user/userDetails",(req,res) => {
    res.send("Hello from User!");
})
app.listen(3000, () => {
  console.log('Server is running on port 3000');
});
