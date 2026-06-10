const mongoose = require("mongoose");

const fraudLogSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order"
    },
    riskScore: {
        type: Number,
        default: 0
    },
    reasons: [{
        type: String,
    }],
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },
}, { timestamps: true });

module.exports = mongoose.model("FraudLog", fraudLogSchema);