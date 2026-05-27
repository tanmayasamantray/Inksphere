const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const upload = require('../middleware/upload.middleware');
const {
  createArticle,
  getArticles,
  getArticleById,
  getArticleBySlug,
  updateArticle,
  deleteArticle,
  toggleLike,
  getMyArticles,
} = require('../controllers/article.controller');

const router = express.Router();

// Public routes
router.get('/', getArticles);
router.get('/slug/:slug', getArticleBySlug);

// Protected routes
router.get('/my-articles', protect, getMyArticles);

// Get single article by ID (protected — also serves draft fetch for edit page)
router.get('/:id', protect, getArticleById);

router.post(
  '/',
  protect,
  upload.single('coverImage'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('content').notEmpty().withMessage('Content is required'),
  ],
  validate,
  createArticle
);

router.put('/:id', protect, upload.single('coverImage'), updateArticle);

router.delete(
  '/:id',
  protect,
  authorize('writer', 'moderator', 'admin'),
  deleteArticle
);

router.put('/:id/like', protect, toggleLike);

module.exports = router;
