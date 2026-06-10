const express =
require("express");

const router =
express.Router();

const {
    createPartner,
    setStatus
}
=
require(
"../controller/deliveryController"
);

router.post(
"/",
createPartner
);

router.put(
"/set-status/:id",
setStatus
);

module.exports =
router;