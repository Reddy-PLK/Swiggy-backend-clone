const Order = require("../models/order");

const calculateRiskScore = async (userId) => {
    let riskScore =0;
    let reasons = [];

const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    const recentOrders = await Order.countDocuments({
        user: userId,
        createdAt: { $gte: tenMinutesAgo }
    });

    if (recentOrders >= 3) {
        riskScore += 40;
        reasons.push("Multiple orders placed within 10 minutes");
    }

    const cancelledOrders = await Order.countDocuments({
        user: userId,
        orderStatus: "cancelled"
    });
    if (cancelledOrders >= 3) {
        riskScore += 30;
        reasons.push("Multiple cancelled orders");
    }
    return { riskScore, reasons };
};

module.exports = {
    calculateRiskScore
};