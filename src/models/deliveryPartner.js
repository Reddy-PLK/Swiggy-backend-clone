const mongoose = require("mongoose");

const deliveryPartnerSchema = new mongoose.Schema(
    {
        name: {
            type : String,
            required : true
        },
        phone: {
            type : String,
            required : true
        },
        isAvailable: {
            type : Boolean,
            default : true
        },
        activeOrders: {
            type : Number,
            default : 0
        },
        location: {
            latitude: {
                type: Number,
                required: true
            },
            longitude: {
                type: Number,
                required: true
            },
        }
    },
    {timestamps : true},
);

module.exports = mongoose.model("DeliveryPartner", deliveryPartnerSchema);