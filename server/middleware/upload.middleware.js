const multer = require('multer');

// Store file in memory buffer — we upload to Cloudinary manually via upload_stream
// This avoids the multer-storage-cloudinary v4 / cloudinary SDK v1.x incompatibility
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed (jpg, png, gif, webp)'), false);
    }
  },
});

module.exports = upload;
