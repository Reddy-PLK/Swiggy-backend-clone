const restaurant = require('../models/restaurant');

exports.createRestaurant = async (req, res) => {
    try {
        if (req.user.role !== 'restaurant') {
            return res.status(403).json({ success: false, message: 'only owners can create restaurants' });
        }
        const existingRestaurant = await restaurant.findOne({ owner: req.user._id });
        if (existingRestaurant) {
            return res.status(400).json({ success: false, message: 'restaurant already exists for this owner' });
        }
        const createdRestaurant = await restaurant.create({
            ...req.body,
            owner: req.user._id,
        })
        res.status(201).json({ success: true, message: "restaurant created successfully", data: createdRestaurant });
    } catch (error) {
        res.status(500).json({ success: false, message: "internal server error" });
    }
};

exports.getMyRestaurant = async (req, res) => {
    try {
        const existingRestaurant = await restaurant.findOne({ owner: req.user._id });
        if (!existingRestaurant) {
            return res.status(404).json({ success: false, message: "restaurant not found" });
        }
        res.status(200).json({ success: true, message: "restaurant found", data: restaurant });
    } catch (error) {
        res.status(500).json({ success: false, message: "error fetching restaurant", error: error.message });
    }
};

exports.updateRestaurant = async (req, res) => {
    try {
        const restaurant = await restaurant.findOne({ owner: req.user._id });
        if (!restaurant) {
            return res.status(404).json({ success: false, message: "restaurant not found" });
        }
        if (restaurant.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "not authorized to update this restaurant" });
        }
        const updatedRestaurant = await restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({ success: true, message: "restaurant updated successfully", data: updatedRestaurant });
    } catch (error) {
        res.status(500).json({ success: false, message: "error updating restaurant", error: error.message });
    }
};

exports.getAllRestaurants = async (req, res) => {
    try {
        const { city, page = 1, limit = 10 } = req.query;
        const query = { isApproved: true };
        if (city) {
            query.city = city;
        }
        const restaurants = await restaurant.find(query).skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: restaurants });
    } catch (error) {
        res.status(500).json({ success: false, message: "error fetching restaurants", error: error.message });
    }
};



