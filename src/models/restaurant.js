const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
    {
        name: {
            type : String,
            required : true,
        },
        owner: {
            type : mongoose.Schema.Types.ObjectId,
            ref : "user",
            required : true,
        },
        city: {
            type : String,
            required : true,
        },
        address: {
            type : String,
            required : true,
        },
        cuisine: {
            type : String,
                required : true
        },
        rating: {
            type : Number,
            default : 0,
        },
        priceRange: {
            type : Number,
            default : 1
        },
        deliveryTime: {
            type : Number,
            default : 30
        },
        isVeg: {
            type : Boolean,
            default : false
        },
        popularity: {
            type : Number,
            default : 0
        },
        images: {
            type : String,
        },
        isApproved: {
            type : Boolean,
            default : false,
        },
        location: {
            latitude: {
                type: Number,
                required: true
            },
            longitude: {
                type: Number,
                required: true
            }
        }
    },
    {timestamps : true},
);

restaurantSchema.index({ name: "text"});
restaurantSchema.index({ cuisine: 1});
restaurantSchema.index({ rating: 1});
restaurantSchema.index({ deliveryTime: 1});
module.exports = mongoose.model("Restaurant", restaurantSchema); 