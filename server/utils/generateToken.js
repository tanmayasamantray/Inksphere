const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// Generate a temporary token for 2FA flow (short-lived)
const generateTempToken = (id) => {
  return jwt.sign({ id, temp: true }, process.env.JWT_SECRET, {
    expiresIn: '10m',
  });
};

module.exports = { generateToken, generateTempToken };
