const Order = require('../models/order');
const Cart = require('../models/cart');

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

        const totalAmount = items.reduce((total, item) => total + item.price * item.quantity, 0);
        const order = await Order.create({
            user: req.user._id,
            restaurant: cart.restaurant._id,
            items,
            totalAmount,
            deliveryAddress,
        });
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
        const orders = await Order.find({ user: req.user._id })
            .populate("restaurant");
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

/*This I am Writing just for testing purpose, you can ignore this function. You can implement order
cancellation functionality as per your requirements. I am just providing a sample implementation here.

We will be adding a new endpoint to cancel an order. This will allow users to cancel their orders
before they are processed by the restaurant. The endpoint will be a PUT request to /api/orders/:id/cancel.

exports.cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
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
};*/