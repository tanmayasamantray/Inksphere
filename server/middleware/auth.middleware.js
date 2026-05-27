const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      console.warn(
        `[AUTH] requestId=${req.requestId || 'n/a'} ${req.method} ${req.originalUrl} denied reason=no-token`
      );
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      console.warn(
        `[AUTH] requestId=${req.requestId || 'n/a'} ${req.method} ${req.originalUrl} denied reason=user-not-found`
      );
      return res.status(401).json({ message: 'User not found' });
    }

    if (user.isBanned) {
      console.warn(
        `[AUTH] requestId=${req.requestId || 'n/a'} ${req.method} ${req.originalUrl} denied reason=banned user=${user._id}`
      );
      return res.status(403).json({ message: 'Account has been banned' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.warn(
      `[AUTH] requestId=${req.requestId || 'n/a'} ${req.method} ${req.originalUrl} denied reason=token-invalid error=${error.message}`
    );
    return res.status(401).json({ message: 'Not authorized, token invalid' });
  }
};

module.exports = { protect };
