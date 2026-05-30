const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const { placeOrder, getMyOrders, mockPayment, getRestaurantOrders, updateOrderStatus } = require('../controller/orderController');

router.use(protect);
router.use(authorize("user"));
router.post('/', placeOrder);
router.get('/my', getMyOrders);
router.post('/verify', mockPayment);
router.get('/restaurant', authorize("restaurant"), getRestaurantOrders);
router.put("/:id/Status", authorize("restaurant"), updateOrderStatus);

module.exports = router;