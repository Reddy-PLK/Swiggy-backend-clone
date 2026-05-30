const Menu = require("../models/Menu");
const Restaurant = require('../models/restaurant');

exports.addMenuItem = async (req, res) => {
    try {
        if (req.user.role !== "restaurant") {
            return res.status(403).json({ success: false, message: "only restaurant owners can add menu items" });
        }
        const restaurant = await Restaurant.findOne({ owner: req.user._id });
        if (!restaurant) {
            return res.status(404).json({ success: false, message: "restaurant not found" });
        }
        if (!restaurant.isApproved) {
            return res.status(403).json({ success: false, message: "restaurant is not approved yet" });
        }

        const menuItem = await Menu.create({
            ...req.body,
            restaurant: restaurant._id,
        });
        res.status(201).json({ success: true, message: "menu item added successfully", data: menuItem });
    } catch (error) {
        res.status(500).json({ success: false, message: "internal server error", error: error.message });
    }
};

exports.getMenubyRestaurant = async (req, res) => {
    try {
        const menuItems = await Menu.find({ restaurant: req.params.id });
        res.status(200).json({ success: true, data: menuItems });
    } catch (error) {
        res.status(500).json({ success: false, message: "internal server error", error: error.message });
    }
};

exports.deleteMenuItem = async (req, res) => {
    try {
        const menuItem = await Menu.findById(req.params.id);
        if (!menuItem) {
            return res.status(404).json({ success: false, message: "Menu item not found" });
        }
        await Menu.findByIdAndDelete(req.params.id);
        res.status(200).json({
            success: true,
            message: "Menu item deleted"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

exports.updateMenuItem = async (req, res) => {
    try {
        const menuItem = await Menu.findById(req.params.id);
        if (!menuItem) {
            return res.status(404).json({ success: false, message: "Menu item not found" });
        }
        await Menu.findByIdAndUpdate(req.params.id, req.body);
        res.status(200).json({
            success: true,
            message: "Menu item updated"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};