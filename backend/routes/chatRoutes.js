const express = require('express');
const router = express.Router();
const { getUserChats, getChatMessages } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getUserChats);
router.get('/:chatId/messages', protect, getChatMessages);

module.exports = router;
