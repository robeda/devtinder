const express = require('express');
const app = express();
const User = require('./models/user');
const connectDB = require('./config/database.js');
app.use(express.json());
app.post('/signup', async (req,res)=>{
    
const user = new User(req.body);
try{
    await user.save();
    res.status(200).send("User created successfully");
}catch(err){
    res.status(500).json({error: "Failed to create user"});
}
})
connectDB().then(()=> {
    console.log('Connected to MongoDB');
    app.listen(3000, () => {
   console.log('Server is running on port 3000');
});
}).catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
});
