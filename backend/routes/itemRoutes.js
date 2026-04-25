const express = require('express');
const router = express.Router();
const { getItems, getDashboardStats, createItem, claimItem, markAsFound } = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/', getItems);
router.get('/dashboard', getDashboardStats);
router.post('/', protect, upload.single('image'), createItem);
router.post('/:id/claim', protect, claimItem);
router.put('/:id/found', protect, markAsFound);

module.exports = router;
