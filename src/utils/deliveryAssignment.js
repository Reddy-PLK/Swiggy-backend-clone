const DeliveryPartner =
require("../models/deliveryPartner");

const calculateDistance =
require("./calculateDistance");

const assignDeliveryPartner = async (restaurant) => {

    console.log("Restaurant received:", restaurant);

    const partners = await DeliveryPartner.find({
        isAvailable: true
    });

    console.log("Available partners:", partners);

    if (!partners.length) {
        console.log("No partners found");
        return null;
    }

    let nearestPartner = null;
    let shortestDistance = Infinity;

    for (const partner of partners) {

        console.log("Checking partner:", partner.name);
        console.log("Partner location:", partner.location);
        console.log("Restaurant location:", restaurant.location);

        if (
            !partner.location ||
            !restaurant.location
        ) {
            console.log("Skipping due to missing location");
            continue;
        }

        const distance = calculateDistance(
            restaurant.location.latitude,
            restaurant.location.longitude,
            partner.location.latitude,
            partner.location.longitude
        );

        console.log("Distance:", distance);

        if (distance < shortestDistance) {
            shortestDistance = distance;
            nearestPartner = partner;
        }
    }

    console.log("Nearest Partner:", nearestPartner);

    if (!nearestPartner) {
        return null;
    }

    nearestPartner.activeOrders += 1;
    await nearestPartner.save();

    return nearestPartner;
};

module.exports = assignDeliveryPartner;