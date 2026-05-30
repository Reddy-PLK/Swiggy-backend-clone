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
        rating: {
            type : Number,
            default : 0,
        },
        images: {
            type : String,
        },
        isApproved: {
            type : Boolean,
            default : false,
        },
    },
    {timestamps : true},
);

module.exports = mongoose.model("Restaurant", restaurantSchema); 