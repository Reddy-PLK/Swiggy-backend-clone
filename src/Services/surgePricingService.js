const SurgeSetting = require('../models/surgeSetting');

const calculateFee = async () => {
    let settings = await SurgeSetting.findOne();
    if (!settings) {
        settings = await SurgeSetting.create({});
    }

    const currentHour = new Date().getHours();
    let fee = settings.baseDeliveryFee;

    if (currentHour >= settings.peakStartHour && currentHour < settings.peakEndHour) {
        fee *= settings.surgeMultiplier;
    }

    return fee;
};

module.exports = {
    calculateFee
};