/**
 * SMTP email transport via Nodemailer.
 * Works with any SMTP server (Gmail, Outlook, self-hosted Postfix, etc.).
 */

const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('SMTP_HOST, SMTP_USER and SMTP_PASS must be configured in .env');
  }

  const port = Number(SMTP_PORT) || 587;

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465, // true for 465 (SSL), false for 587 (STARTTLS)
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  return transporter;
};

const sendSmtpEmail = async ({ to, subject, html }) => {
  const senderEmail = process.env.SENDER_EMAIL || process.env.SMTP_USER;
  const senderName = process.env.SENDER_NAME || 'Inksphere';

  return getTransporter().sendMail({
    from: `"${senderName}" <${senderEmail}>`,
    to,
    subject,
    html,
  });
};

module.exports = { sendSmtpEmail };
