const transporter = require('../config/email');

const sendEmail = async ({ to, subject, html }) => {
  const mailOptions = {
    from: `"Inksphere" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};

const sendOtpEmail = async (email, otp, type = 'login') => {
  const subject =
    type === 'login'
      ? 'Inksphere - Login Verification Code'
      : 'Inksphere - Email Verification Code';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1a1a2e;">Inksphere</h2>
      <p>Your verification code is:</p>
      <div style="background: #f0f0f0; padding: 20px; text-align: center; border-radius: 8px;">
        <h1 style="color: #1a1a2e; letter-spacing: 8px; margin: 0;">${otp}</h1>
      </div>
      <p style="color: #666; margin-top: 16px;">
        This code expires in 10 minutes. Do not share this code with anyone.
      </p>
    </div>
  `;

  await sendEmail({ to: email, subject, html });
};

module.exports = { sendEmail, sendOtpEmail };
