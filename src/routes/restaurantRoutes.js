const express = require('express');
const router = express.Router();
const{ createRestaurant, getMyRestaurant, updateRestaurant, searchRestaurants ,getAllRestaurants} = require('../controller/restaurantController');
const{ protect } = require('../middleware/authMiddleware');

router.post('/', protect, createRestaurant);
router.get('/my', protect, getMyRestaurant);
router.put('/:id', protect, updateRestaurant);
router.get('/search', searchRestaurants);
router.get('/', getAllRestaurants);
module.exports = router;