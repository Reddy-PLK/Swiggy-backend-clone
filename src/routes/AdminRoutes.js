const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const { getAllUsers, toggleBlockUser, approveRestaurant, getAllOrders, getPlatformStatistics } = require('../controller/AdminController');

router.use(protect);
router.use(authorize("admin"));

router.get('/', getAllUsers);
router.put('/Users/:id', toggleBlockUser);
router.put('/Restaurants/:id', approveRestaurant);
router.get('/orders', getAllOrders);
router.get('/statistics', getPlatformStatistics);

module.exports = router;