const express = require('express');
const router = express.Router();
const asyncHandler = require('../middleware/asyncHandler');
const { protect } = require('../middleware/auth');
const { getMe, updateMe, deleteMe, getSuggestions } = require('../controllers/userController');

router.get('/me', protect, asyncHandler(getMe));
router.put('/me', protect, asyncHandler(updateMe));
router.delete('/me', protect, asyncHandler(deleteMe));
router.get('/me/suggestions', protect, asyncHandler(getSuggestions));

module.exports = router;
