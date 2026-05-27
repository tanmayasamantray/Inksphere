const User = require('../models/User');
const Article = require('../models/Article');
const Comment = require('../models/Comment');
const Report = require('../models/Report');
const View = require('../models/View');
const ModeratorRequest = require('../models/ModeratorRequest');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalArticles = await Article.countDocuments({ status: 'published' });
    const totalComments = await Comment.countDocuments();
    const pendingReports = await Report.countDocuments({ status: 'pending' });
    const pendingModRequests = await ModeratorRequest.countDocuments({ status: 'pending' });

    // User breakdown by role
    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    // Articles over last 30 days (time-series)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const articlesOverTime = await Article.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo }, status: 'published' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Views over last 30 days
    const viewsOverTime = await View.aggregate([
      { $match: { viewedAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$viewedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // User growth over last 30 days
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top articles by views
    const topArticles = await Article.find({ status: 'published' })
      .sort({ views: -1 })
      .limit(5)
      .populate('author', 'name')
      .select('title views likes slug');

    res.json({
      totalUsers,
      totalArticles,
      totalComments,
      pendingReports,
      pendingModRequests,
      usersByRole,
      articlesOverTime,
      viewsOverTime,
      userGrowth,
      topArticles,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all users (admin)
// @route   GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalUsers: total,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a user (admin can delete writers, readers, moderators)
// @route   DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin accounts' });
    }

    // Delete user's articles and comments
    await Article.deleteMany({ author: user._id });
    await Comment.deleteMany({ author: user._id });

    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get moderator requests
// @route   GET /api/admin/moderator-requests
const getModeratorRequests = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const requests = await ModeratorRequest.find(filter)
      .populate('user', 'name email role createdAt')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Approve/Reject moderator request
// @route   PUT /api/admin/moderator-requests/:id
const handleModeratorRequest = async (req, res) => {
  try {
    const { status, comment } = req.body; // 'approved' or 'rejected'

    const request = await ModeratorRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = status;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();
    request.adminComment = comment || '';
    await request.save();

    // If approved, upgrade user to moderator
    if (status === 'approved') {
      await User.findByIdAndUpdate(request.user, { role: 'moderator' });
    }

    res.json({ message: `Request ${status}`, request });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getStats,
  getUsers,
  deleteUser,
  getModeratorRequests,
  handleModeratorRequest,
};
