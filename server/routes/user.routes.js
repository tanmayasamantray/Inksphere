const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const {
  updateProfile,
  getMyStats,
  requestModerator,
  getUserProfile,
} = require('../controllers/user.controller');

const router = express.Router();

// Specific routes MUST come before catch-all /:id route
router.put('/profile', protect, upload.single('avatar'), updateProfile);

router.get('/my-stats', protect, getMyStats);

router.post(
  '/request-moderator',
  protect,
  [body('reason').trim().notEmpty().withMessage('Reason is required')],
  validate,
  requestModerator
);

// Catch-all route for public profile - MUST be last
router.get('/:id', getUserProfile);

module.exports = router;
