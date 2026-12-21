const jwt = require("jsonwebtoken");
const User = require("./../models/user");
const userAuth = async (req, res, next) => {
    const token = req.cookies.token || req.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) {
        return res.status(401).json({ message: "Authentication required" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is required");
    }

    let decodedToken;
    try {
        decodedToken = jwt.verify(token, secret);
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired authentication token" });
    }

    const user = await User.findById(decodedToken._id);
    if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    req.user = user;
    return next();
}
module.exports = {userAuth};