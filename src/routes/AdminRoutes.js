const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const { getAllUsers, toggleBlockUser, approveRestaurant, getAllOrders, getPlatformStatistics, getSurgeSettings, updateSurgeSettings, getFraudOrders, approveFraudOrder, rejectFraudOrder } = require('../controller/AdminController');

router.use(protect);
router.use(authorize("admin"));

router.get('/', getAllUsers);
router.put('/Users/:id', toggleBlockUser);
router.put('/Restaurants/:id', approveRestaurant);
router.get('/orders', getAllOrders);
router.get('/statistics', getPlatformStatistics);
router.get('/surge-settings', getSurgeSettings);
router.put('/surge-settings', updateSurgeSettings);
router.get('/fraud/orders', getFraudOrders);
router.put('/fraud/approve/:id', approveFraudOrder);
router.put('/fraud/reject/:id', rejectFraudOrder);

module.exports = router;