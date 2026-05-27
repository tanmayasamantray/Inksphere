const User = require('../models/User');
const Article = require('../models/Article');
const View = require('../models/View');
const ModeratorRequest = require('../models/ModeratorRequest');
const { uploadToImageKit } = require('../config/imagekit');

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateProfile = async (req, res) => {
  try {
    const { name, bio } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (req.file) {
      try {
        const result = await uploadToImageKit(req.file.buffer, req.file.originalname, '/inksphere/avatars');
        updateData.avatar = result.url;
      } catch (uploadErr) {
        console.warn(`[IMAGEKIT] Avatar upload failed: ${uploadErr.message}`);
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
    });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get writer statistics
// @route   GET /api/users/my-stats
const getMyStats = async (req, res) => {
  try {
    const totalArticles = await Article.countDocuments({ author: req.user._id });
    const publishedArticles = await Article.countDocuments({
      author: req.user._id,
      status: 'published',
    });

    // Total views on user's articles
    const userArticles = await Article.find({ author: req.user._id }).select('_id views');
    const totalViews = userArticles.reduce((sum, a) => sum + a.views, 0);

    // Total likes
    const totalLikes = await Article.aggregate([
      { $match: { author: req.user._id } },
      { $project: { likesCount: { $size: '$likes' } } },
      { $group: { _id: null, total: { $sum: '$likesCount' } } },
    ]);

    // Views over last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const articleIds = userArticles.map((a) => a._id);

    const viewsOverTime = await View.aggregate([
      { $match: { article: { $in: articleIds }, viewedAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$viewedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Top performing articles
    const topArticles = await Article.find({ author: req.user._id, status: 'published' })
      .sort({ views: -1 })
      .limit(5)
      .select('title views likes slug createdAt');

    res.json({
      totalArticles,
      publishedArticles,
      totalViews,
      totalLikes: totalLikes[0]?.total || 0,
      viewsOverTime,
      topArticles,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Request to become moderator
// @route   POST /api/users/request-moderator
const requestModerator = async (req, res) => {
  try {
    const { reason } = req.body;

    // Check if user is already admin or moderator
    if (req.user.role === 'admin' || req.user.role === 'moderator') {
      return res.status(400).json({ message: 'You are already an admin/moderator' });
    }

    // Check for existing pending request
    const existingRequest = await ModeratorRequest.findOne({
      user: req.user._id,
      status: 'pending',
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You already have a pending request' });
    }

    const request = await ModeratorRequest.create({
      user: req.user._id,
      reason,
    });

    res.status(201).json({ message: 'Request submitted successfully', request });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get public user profile
// @route   GET /api/users/:id
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name avatar bio role createdAt'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const articles = await Article.find({
      author: req.params.id,
      status: 'published',
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('title slug excerpt coverImage createdAt views likes');

    res.json({ user, articles });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { updateProfile, getMyStats, requestModerator, getUserProfile };
