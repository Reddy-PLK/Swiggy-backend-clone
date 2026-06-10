const mongoose = require('mongoose');

const surgeSettingSchema = new mongoose.Schema({
    baseDeliveryFee: {
        type: Number,
        default: 30
    },
    surgeMultiplier: {
        type: Number,
        default: 1.5
    },
    peakStartHour: {
        type: Number,
        default: 12
    },
    peakEndHour: {
        type: Number,
        default: 14
    }
});

module.exports = mongoose.models.SurgeSetting || mongoose.model("SurgeSetting", surgeSettingSchema);