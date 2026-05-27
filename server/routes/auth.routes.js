const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate.middleware');
const {
  register,
  verifyEmail,
  login,
  verify2FA,
  getMe,
  resendOtp,
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  validate,
  register
);

router.post(
  '/verify-email',
  [
    body('userId').notEmpty().withMessage('User ID is required'),
    body('code').isLength({ min: 6, max: 6 }).withMessage('Invalid OTP code'),
  ],
  validate,
  verifyEmail
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

router.post(
  '/verify-2fa',
  [
    body('tempToken').notEmpty().withMessage('Token is required'),
    body('code').isLength({ min: 6, max: 6 }).withMessage('Invalid OTP code'),
  ],
  validate,
  verify2FA
);

router.post('/resend-otp', resendOtp);

router.get('/me', protect, getMe);

module.exports = router;
