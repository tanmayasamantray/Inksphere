/**
 * ImageKit upload helper.
 * Uses the ImageKit Upload API V1 directly via Node.js built-in fetch.
 * Auth: Basic auth with privateKey as username, empty password.
 */

const UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload';

/**
 * Upload a file Buffer to ImageKit.
 * @param {Buffer} buffer  - File buffer from multer memoryStorage
 * @param {string} fileName - Original file name
 * @param {string} folder   - Destination folder in ImageKit (default: /inksphere)
 * @returns {Promise<{url: string, fileId: string, thumbnailUrl: string}>}
 */
const uploadToImageKit = async (buffer, fileName, folder = '/inksphere-dev') => {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

  if (!privateKey || !urlEndpoint) {
    throw new Error('ImageKit credentials not configured in .env');
  }

  // Encode file as base64
  const base64File = buffer.toString('base64');

  // Build multipart form
  const FormData = (await import('node:buffer')).Blob
    ? undefined
    : undefined;

  // Use URLSearchParams for simplicity — ImageKit accepts base64 as 'file' field
  const body = new URLSearchParams();
  body.append('file', base64File);
  body.append('fileName', fileName.replace(/[^a-zA-Z0-9._-]/g, '_'));
  body.append('folder', folder);
  body.append('useUniqueFileName', 'true');

  const credentials = Buffer.from(`${privateKey}:`).toString('base64');

  const response = await fetch(UPLOAD_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `ImageKit upload failed (${response.status}): ${data.message || JSON.stringify(data)}`
    );
  }

  return {
    url: data.url,
    fileId: data.fileId,
    thumbnailUrl: data.thumbnailUrl,
  };
};

module.exports = { uploadToImageKit };
