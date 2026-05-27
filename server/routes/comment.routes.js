const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
  createComment,
  getArticleComments,
  deleteComment,
} = require('../controllers/comment.controller');

const router = express.Router();

router.get('/article/:articleId', getArticleComments);

router.post(
  '/',
  protect,
  [body('content').trim().notEmpty().withMessage('Comment content is required')],
  validate,
  createComment
);

router.delete(
  '/:id',
  protect,
  deleteComment
);

module.exports = router;
