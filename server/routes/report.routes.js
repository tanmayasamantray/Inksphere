const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
  createReport,
  getReports,
  updateReportStatus,
} = require('../controllers/report.controller');

const router = express.Router();

router.post(
  '/',
  protect,
  [
    body('reason')
      .isIn(['spam', 'harassment', 'inappropriate', 'misinformation', 'other'])
      .withMessage('Invalid report reason'),
    body('articleId').notEmpty().withMessage('Article ID is required'),
  ],
  validate,
  createReport
);

router.get('/', protect, authorize('admin', 'moderator'), getReports);

router.put(
  '/:id',
  protect,
  authorize('admin', 'moderator'),
  [
    body('status')
      .isIn(['reviewed', 'dismissed'])
      .withMessage('Invalid status'),
  ],
  validate,
  updateReportStatus
);

module.exports = router;
