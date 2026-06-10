const user = require('../models/user');
const User = require('../models/user');
const Order = require('../models/order');
const Restaurant = require('../models/restaurant');
const FraudLog = require('../models/fraudlog');
const SurgeSetting = require('../models/surgeSetting');

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.status(200).json({
            success: true,
            data: users,
            count: users.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

exports.toggleBlockUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        user.isBlocked = !user.isBlocked;
        await user.save();
        res.status(200).json({
            success: true,
            message: `User has been ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error toggling user block status",
            error: error.message
        });
    }
};

exports.approveRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
        }
        restaurant.isApproved = !restaurant.isApproved;
        await restaurant.save();
        res.status(200).json({
            success: true,
            message: `Restaurant has been ${restaurant.isApproved ? 'approved' : 'disapproved'} successfully`,
            data: restaurant
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error approving/disapproving restaurant",
            error: error.message
        });
    }
};

exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .populate("restaurant", "name");
        res.status(200).json({
            success: true,
            data: orders,
            count: orders.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching orders",
            error: error.message
        });
    }
};

exports.getPlatformStatistics = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalRestaurants = await Restaurant.countDocuments();
        const totalOrders = await Order.countDocuments();
        const totalRevenue = await Order.aggregate([
            {
                $match: { paymentStatus: "paid" },
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalAmount" }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalRestaurants,
                totalOrders,
                totalRevenue: totalRevenue > 0 ? totalRevenue[0].totalRevenue : 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching platform statistics",
            error: error.message
        });
    }
};

exports.getFraudOrders = async (req, res) => {
    try {
        const fraudOrders = await FraudLog.find()
            .populate("user", "name email")
            .populate("order");
        res.status(200).json({
            success: true,
            count: fraudOrders.length,
            data: fraudOrders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching fraud orders",
            error: error.message
        });
    }
};

exports.approveFraudOrder = async (req, res) => {
    try {
        const fraudLog = await FraudLog.findById(req.params.id);
        if (!fraudLog) {
            return res.status(404).json({
                success: false,
                message: "Fraud Log not found"
            });
        }
        fraudLog.status = "approved";
        await fraudLog.save();
        res.status(200).json({
            success: true,
            message: "Fraud order approved successfully",
            data: fraudLog
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error approving fraud order",
            error: error.message
        });
    }
};

exports.rejectFraudOrder = async (req, res) => {
    try {
        const fraudLog = await FraudLog.findById(req.params.id);
        if (!fraudLog) {
            return res.status(404).json({
                success: false,
                message: "Fraud Log not found"
            });
        }
        fraudLog.status = "rejected";
        await fraudLog.save();
        res.status(200).json({
            success: true,
            message: "Fraud order rejected successfully",
            data: fraudLog
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error rejecting fraud order",
            error: error.message
        });
    }
};

exports.getSurgeSettings = async (req, res) => {
    try {

        let settings = await SurgeSetting.findOne();

        if (!settings) {
            settings = await SurgeSetting.create({});
        }

        res.status(200).json({
            success: true,
            data: settings
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Error fetching surge settings",
            error: error.message
        });

    }
};

exports.updateSurgeSettings = async (req, res) => {
    try {

        let settings = await SurgeSetting.findOne();

        if (!settings) {
            settings = await SurgeSetting.create({});
        }

        settings.baseDeliveryFee =
            req.body.baseDeliveryFee ?? settings.baseDeliveryFee;

        settings.surgeMultiplier =
            req.body.surgeMultiplier ?? settings.surgeMultiplier;

        settings.peakStartHour =
            req.body.peakStartHour ?? settings.peakStartHour;

        settings.peakEndHour =
            req.body.peakEndHour ?? settings.peakEndHour;

        await settings.save();

        res.status(200).json({
            success: true,
            message: "Surge settings updated successfully",
            data: settings
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Error updating surge settings",
            error: error.message
        });

    }
};  