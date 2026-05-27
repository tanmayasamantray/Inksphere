const User = require('../models/User');
const Article = require('../models/Article');
const Comment = require('../models/Comment');
const Report = require('../models/Report');

// @desc    Get moderator dashboard data
// @route   GET /api/moderator/dashboard
const getDashboard = async (req, res) => {
  try {
    const pendingReports = await Report.countDocuments({ status: 'pending' });
    const reviewedToday = await Report.countDocuments({
      reviewedBy: req.user._id,
      updatedAt: { $gte: new Date().setHours(0, 0, 0, 0) },
    });

    const recentReports = await Report.find({ status: 'pending' })
      .populate('article', 'title slug')
      .populate('reportedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ pendingReports, reviewedToday, recentReports });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete user (moderator can delete writers and readers)
// @route   DELETE /api/moderator/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Moderators can only delete writers and readers
    if (user.role === 'admin' || user.role === 'moderator') {
      return res
        .status(403)
        .json({ message: 'Cannot delete admin or moderator accounts' });
    }

    await Article.deleteMany({ author: user._id });
    await Comment.deleteMany({ author: user._id });
    await user.deleteOne();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getDashboard, deleteUser };
