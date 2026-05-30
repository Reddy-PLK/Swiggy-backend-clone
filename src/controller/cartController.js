const Cart = require('../models/cart');
const menu = require('../models/Menu');

exports.addToCart = async (req, res) => {
    try {
        const { menuItemId, quantity } = req.body;

        if (!menuItemId) {
            return res.status(400).json({
                success: false,
                message: "Menu item ID is required",
            });
        }

        if (!quantity || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be greater than zero",
            });
        }

        const menuItem = await menu.findById(menuItemId);

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: "Menu item not found",
            });
        }

        if (!menuItem.restaurant) {
            return res.status(400).json({
                success: false,
                message: "Menu item is not associated with a restaurant",
            });
        }

        let cart = await Cart.findOne({ user: req.user._id }).populate("items.menuItem");

        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                restaurant: menuItem.restaurant,
                items: [{ menuItem: menuItemId, quantity }],
                totalPrice: menuItem.price * quantity,
            });

            cart = await Cart.findById(cart._id).populate("items.menuItem");

            return res.status(200).json({
                success: true,
                message: "Item added to cart successfully",
                data: cart,
            });
        }

        if (cart.restaurant.toString() !== menuItem.restaurant.toString()) {
            return res.status(400).json({
                success: false,
                message: "You can only add items from one restaurant to the cart",
            });
        }

        const existingItem = cart.items.find(
            (item) => item.menuItem._id.toString() === menuItemId
        );

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.items.push({ menuItem: menuItemId, quantity });
        }

        cart.totalPrice = cart.items.reduce((total, item) => {
            const price = item.menuItem.price || 0;
            return total + price * item.quantity;
        }, 0);

        await cart.save();
        await cart.populate("items.menuItem");

        return res.status(200).json({
            success: true,
            message: "Item added to cart successfully",
            data: cart,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error adding item to cart",
            error: error.message,
        });
    }
};

exports.getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id }).populate("items.menuItem");

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error fetching cart",
            error: error.message,
        });
    }
};

exports.updateCartItem = async (req, res) => {
    try {
        const { quantity } = req.body;

        if (quantity === undefined || quantity === null) {
            return res.status(400).json({
                success: false,
                message: "Quantity is required",
            });
        }

        const cart = await Cart.findOne({ user: req.user._id }).populate("items.menuItem");

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        const item = cart.items.find(
            (i) => i._id.toString() === req.params.itemId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found",
            });
        }

        if (quantity <= 0) {
            cart.items = cart.items.filter(
                (i) => i._id.toString() !== req.params.itemId
            );
        } else {
            item.quantity = quantity;
        }

        cart.totalPrice = cart.items.reduce((total, item) => {
            const price = item.menuItem?.price || 0;
            return total + price * item.quantity;
        }, 0);

        await cart.save();
        await cart.populate("items.menuItem");

        return res.status(200).json({
            success: true,
            message: "Cart item updated successfully",
            data: cart,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error updating cart item",
            error: error.message,
        });
    }
};

exports.removeCartItem = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id }).populate("items.menuItem");

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        const itemExists = cart.items.some(
            (item) => item._id.toString() === req.params.itemId
        );

        if (!itemExists) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found",
            });
        }

        cart.items = cart.items.filter(
            (item) => item._id.toString() !== req.params.itemId
        );

        cart.totalPrice = cart.items.reduce((total, item) => {
            const price = item.menuItem?.price || 0;
            return total + price * item.quantity;
        }, 0);

        await cart.save();
        await cart.populate("items.menuItem");

        return res.status(200).json({
            success: true,
            message: "Cart item removed successfully",
            data: cart,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error removing cart item",
            error: error.message,
        });
    }
};

exports.clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found",
            });
        }

        await Cart.findOneAndDelete({ user: req.user._id });

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error clearing cart",
            error: error.message,
        });
    }
};