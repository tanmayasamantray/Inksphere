const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  connectionTimeout: 10000, // 10s to establish connection
  greetingTimeout: 10000,   // 10s for SMTP greeting
  socketTimeout: 15000,     // 15s for socket inactivity
});

module.exports = transporter;
