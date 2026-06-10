const Order = require('../models/order');
const Cart = require('../models/cart');
const FraudLog = require('../models/fraudlog');
const { calculateRiskScore } = require('../services/fraudService');
const { calculateFee } = require('../services/surgePricingService');
const assignDeliveryPartner = require("../utils/deliveryAssignment");
const Notification = require("../models/notification");

exports.placeOrder = async (req, res) => {
    try {
        const { deliveryAddress } = req.body;
        const cart = await Cart.findOne({ user: req.user._id })
            .populate("items.menuItem")
            .populate("restaurant");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }
        if (!cart.restaurant.isApproved) {
            return res.status(400).json({
                success: false,
                message: "Restaurant is not approved yet. Please try again",
            });
        }

        const items = cart.items.map((item) => ({
            menuItem: item.menuItem._id,
            quantity: item.quantity,
            price: item.menuItem.price,
            name: item.menuItem.name,
        }));

        const foodAmount = items.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const deliveryFee = await calculateFee();
        const assignedPartner = await assignDeliveryPartner(cart.restaurant);

        const totalAmount = foodAmount + deliveryFee;
        const fraudResult = await calculateRiskScore(req.user._id);
        const order = await Order.create({
            user: req.user._id,
            restaurant: cart.restaurant._id,
            deliveryPartner:
                assignedPartner
                    ? assignedPartner._id
                    : null,
            items,
            totalAmount,
            deliveryFee,
            deliveryAddress,
            riskScore: fraudResult.riskScore,
            isSuspicious: fraudResult.riskScore >= 50
        });
        if (assignedPartner) {
            console.log("Assigned Partner:", assignedPartner);
            assignedPartner.activeOrders += 1;

            await assignedPartner.save();
        }
        if (order.isSuspicious) {
            await FraudLog.create({
                user: req.user._id,
                order: order._id,
                riskScore: order.riskScore,
                reasons: fraudResult.reasons
            });
        }
        await Cart.findOneAndDelete({ user: req.user._id });
        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error placing order",
            error: error.message
        });
    }
};

exports.mockPayment = async (req, res) => {
    try {
        const { orderId } = req.body;
        const order = await Order.findById(orderId);
        order.paymentStatus = "paid";
        order.orderStatus = "confirmed";
        await order.save();
        res.status(200).json({
            success: true,
            message: "Payment mocked successfully",
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error mocking payment",
            error: error.message
        });
    }
};

exports.getMyOrders = async (req, res) => {
    try {

        const orders = await Order.find({
            user: req.user._id
        })
            .populate("restaurant")
            .populate("deliveryPartner");

        res.status(200).json({
            success: true,
            data: orders
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Error retrieving orders",
            error: error.message
        });

    }
};



exports.getRestaurantOrders = async (req, res) => {
    try {
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
        }
        const orders = await Order.find({ restaurant: restaurant._id })
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            data: orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error retrieving restaurant orders",
            error: error.message
        });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id)
            .populate("restaurant");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant || restaurant._id.toString() !== order.restaurant._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "not authorized to update this order"
            });
        }
        order.orderStatus = status;
        await order.save();
        let notificationMessage = "";
        switch (status) {
            case "confirmed":
                notificationMessage = "Your order has been confirmed.";
                break;
            case "preparing":
                notificationMessage = "Your order is being prepared.";
                break;
            case "out for delivery":
                notificationMessage = "Your order is on the way.";
                break;
            case "delivered":
                notificationMessage = "Your order has been delivered.";
                break;
            case "cancelled":
                notificationMessage = "Your order has been cancelled.";
                break;
            default:
                notificationMessage = "Your order status has been updated.";
        }
        if (notificationMessage) {

            await Notification.create({
                user: order.user,
                order: order._id,
                message: notificationMessage
            });

        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error updating order status",
            error: error.message
        });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("restaurant")
            .populate("deliveryPartner");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error retrieving order",
            error: error.message
        });
    }
};

exports.cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (order.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to cancel this order"
            });
        }

        if (order.orderStatus === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Order already cancelled"
            });
        }

        order.orderStatus = "cancelled";
        await order.save();

        res.status(200).json({
            success: true,
            message: "Order cancelled successfully",
            data: order
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error cancelling order",
            error: error.message
        });
    }
};

exports.calculateDeliveryFee = async (req, res) => {
    try {

        const fee = await calculateFee();

        res.status(200).json({
            success: true,
            deliveryFee: fee
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Error calculating delivery fee",
            error: error.message
        });

    }
};