const User = require('../models/User');
const Otp = require('../models/Otp');
const generateOtp = require('../utils/generateOtp');
const { sendOtpEmail } = require('../utils/sendEmail');
const { generateToken, generateTempToken } = require('../utils/generateToken');
const bcrypt = require('bcryptjs');

// @desc    Register a new user
// @route   POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password });

    // Send verification OTP (non-blocking — don't let SMTP failures block registration)
    const otp = generateOtp();
    await Otp.create({
      user: user._id,
      code: otp,
      type: 'verification',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    // Fire and forget — respond immediately, email sends in background
    sendOtpEmail(email, otp, 'verification').catch((err) => {
      console.error(`[EMAIL] Failed to send verification OTP to ${email}: ${err.message}`);
    });

    res.status(201).json({
      message: 'Registration successful. Please verify your email.',
      userId: user._id,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Verify email with OTP
// @route   POST /api/auth/verify-email
const verifyEmail = async (req, res) => {
  try {
    const { userId, code } = req.body;

    const otpRecord = await Otp.findOne({
      user: userId,
      type: 'verification',
      expiresAt: { $gt: new Date() },
    });

    if (!otpRecord || otpRecord.code !== code) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    await User.findByIdAndUpdate(userId, { isVerified: true });
    await Otp.deleteMany({ user: userId, type: 'verification' });

    const token = generateToken(userId);

    res.json({ message: 'Email verified successfully', token });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Login user (step 1 - credentials)
// @route   POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.isBanned) {
      return res.status(403).json({ message: 'Account has been banned' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email first' });
    }

    // Check if 2FA is required (admin and moderator)
    if (user.role === 'admin' || user.role === 'moderator') {
      const otp = generateOtp();
      await Otp.deleteMany({ user: user._id, type: 'login' });
      await Otp.create({
        user: user._id,
        code: otp,
        type: 'login',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });

      sendOtpEmail(user.email, otp, 'login').catch((err) => {
        console.error(`[EMAIL] Failed to send 2FA OTP to ${user.email}: ${err.message}`);
      });

      const tempToken = generateTempToken(user._id);

      return res.json({
        requires2FA: true,
        tempToken,
        message: 'OTP sent to your email',
      });
    }

    // For readers/writers, direct login
    const token = generateToken(user._id);
    res.json({
      requires2FA: false,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Verify 2FA OTP (step 2 for admin/moderator)
// @route   POST /api/auth/verify-2fa
const verify2FA = async (req, res) => {
  try {
    const { tempToken, code } = req.body;

    const jwt = require('jsonwebtoken');
    let decoded;
    try {
      decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: 'Session expired, please login again' });
    }

    if (!decoded.temp) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    const otpRecord = await Otp.findOne({
      user: decoded.id,
      type: 'login',
      expiresAt: { $gt: new Date() },
    });

    if (!otpRecord || otpRecord.code !== code) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    await Otp.deleteMany({ user: decoded.id, type: 'login' });

    const user = await User.findById(decoded.id);
    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Resend OTP
// @route   POST /api/auth/resend-otp
const resendOtp = async (req, res) => {
  try {
    const { userId, type } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await Otp.deleteMany({ user: userId, type });

    const otp = generateOtp();
    await Otp.create({
      user: userId,
      code: otp,
      type,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    sendOtpEmail(user.email, otp, type).catch((err) => {
      console.error(`[EMAIL] Failed to resend OTP to ${user.email}: ${err.message}`);
    });

    res.json({ message: 'OTP sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { register, verifyEmail, login, verify2FA, getMe, resendOtp };
