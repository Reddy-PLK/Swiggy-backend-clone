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
        const existingrestaurant = await restaurant.findOne({ owner: req.user._id });
        if (!existingrestaurant) {
            return res.status(404).json({ success: false, message: "restaurant not found" });
        }
        if (existingrestaurant.owner.toString() !== req.user._id.toString()) {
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

exports.searchRestaurants = async (req, res) => {
    try {
        const {
            cuisine,
            rating,
            maxDeliveryTime,
            isVeg,
            keyword
        } = req.query;
        let matchStage = { isApproved: true };
        if (cuisine) {
            matchStage.cuisine = cuisine;
        }
        if (rating) {
            matchStage.rating = { $gte: Number(rating) };
        }
        if (maxDeliveryTime) {
            matchStage.deliveryTime = { $lte: Number(maxDeliveryTime) };
        }
        if (isVeg !== undefined) {
            matchStage.isVeg = isVeg === 'true';
        }
        if (keyword) {
            matchStage.$text = { $search: keyword };
        }
        const pipeline = [{ $match: matchStage }];
        if (keyword) {
            pipeline.push({ $match: { name: { $regex: keyword, $options: 'i' } } });
        }

        pipeline.push({
            $sort: {
                rating: -1,
                popularity: -1
            }
        });

        const restaurants = await restaurant.aggregate(pipeline);

        res.status(200).json({
            success: true,
            count: restaurants.length,
            data: restaurants
        });

    } catch (error) {
        res.status(500).json({ success: false, message: "error searching restaurants", error: error.message });
    }
};

exports.getRecommendations = async (req, res) => {
    try {
        const userId = req.params.userId;
        const Order = require("../models/order");
        const previousOrders = await Order.find({ user: userId }).populate("restaurant");
        if (previousOrders.length === 0) {
            const restaurants = await restaurant.find({ isApproved: true }).sort({ rating: -1, popularity: -1 }).limit(5);
            return res.status(200).json({ success: true, message: "No previous orders found", data: restaurants });
        }
        const cuisines = previousOrders.map(order => order.restaurant.cuisine);
        const recommendations = await restaurant.find({ cuisine: { $in: cuisines }, isApproved: true }).sort({ rating: -1, popularity: -1 }).limit(10);
        res.status(200).json({ success: true, count: recommendations.length, data: recommendations });

    } catch (error) {
        res.status(500).json({ success: false, message: "error fetching recommendations", error: error.message });
    }
};