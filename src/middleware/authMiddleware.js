const jwt = require('jsonwebtoken');
const User = require('../models/user');

exports.protect = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res
            .status(401)
            .json({ success: false, message: "Not authorized, no token" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user || user.isBlocked) {
            return res
            .status(401)
            .json({ success: false, message: "Access denied, user is blocked" });
        }
        req.user = user;
        next();
    } catch (error) {
        return res
        .status(401)
        .json({ success: false, message: "Not authorized, token failed" });
    }
};

exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res
            .status(403)
            .json({ success: false, message: "Not authorized to access this route" });
        }
        next();
    };
};