const express = require('express');
const router = express.Router();
const { addMenuItem, getMenubyRestaurant, deleteMenuItem, updateMenuItem } = require('../controller/menuController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, addMenuItem);
router.get('/:id', getMenubyRestaurant);
router.delete('/:id', protect, deleteMenuItem);
router.put('/', updateMenuItem);
module.exports = router;