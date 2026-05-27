const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const { getDashboard, deleteUser } = require('../controllers/moderator.controller');

const router = express.Router();

// All moderator routes require moderator role
router.use(protect, authorize('moderator'));

router.get('/dashboard', getDashboard);
router.delete('/users/:id', deleteUser);

module.exports = router;
