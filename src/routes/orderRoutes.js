const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const { placeOrder, getMyOrders, getOrderById, cancelOrder, mockPayment, getRestaurantOrders, updateOrderStatus, calculateDeliveryFee } = require('../controller/orderController');

router.use(protect);
router.use(authorize("user"));
router.get('/calculate-delivery-fee', calculateDeliveryFee);
router.post('/', placeOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelOrder);
router.post('/verify', mockPayment);
router.get('/restaurant', authorize("restaurant"), getRestaurantOrders);
router.put("/:id/status", authorize("restaurant"), updateOrderStatus);

module.exports = router;