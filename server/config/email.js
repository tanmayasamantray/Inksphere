/**
 * Brevo (formerly Sendinblue) transactional email via HTTP API.
 * No SDK needed — uses built-in fetch.
 */

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

const sendBrevoEmail = async ({ to, subject, html }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.SENDER_EMAIL || 'noreply@inksphere.app';
  const senderName = process.env.SENDER_NAME || 'Inksphere';

  if (!apiKey) {
    throw new Error('BREVO_API_KEY is not configured in .env');
  }

  const response = await fetch(BREVO_API_URL, {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      `Brevo API error (${response.status}): ${error.message || JSON.stringify(error)}`
    );
  }

  return response.json();
};

module.exports = { sendBrevoEmail };
