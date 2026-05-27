const express = require('express');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const {
  getStats,
  getUsers,
  deleteUser,
  getModeratorRequests,
  handleModeratorRequest,
} = require('../controllers/admin.controller');

const router = express.Router();

// All admin routes require admin role
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/moderator-requests', getModeratorRequests);
router.put('/moderator-requests/:id', handleModeratorRequest);

module.exports = router;
