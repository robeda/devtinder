const mongoose = require('mongoose');
// const connectDB = async () => {
//     await mongoose.connect('mongodb+srv://robeda27july_db_user:lHS0PMhuxGHhSX8C@hellocluster.h0muh6p.mongodb.net/');
// }
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb+srv://robeda27july_db_user:lHS0PMhuxGHhSX8C@hellocluster.h0muh6p.mongodb.net/devTinder?retryWrites=true&w=majority');

        console.log('MongoDB connected successfully');
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        throw error;
    }
};
module.exports = connectDB;