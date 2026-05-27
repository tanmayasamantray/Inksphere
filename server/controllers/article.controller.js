const Article = require('../models/Article');
const View = require('../models/View');
const Comment = require('../models/Comment');
const { uploadToImageKit } = require('../config/imagekit');

// @desc    Create a new article
// @route   POST /api/articles
const createArticle = async (req, res) => {
  try {
    const { title, content, excerpt, tags, status } = req.body;

    const articleData = {
      title,
      content,
      excerpt,
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
      status: status || 'draft',
      author: req.user._id,
    };

    let uploadWarning = null;
    if (req.file) {
      try {
        const result = await uploadToImageKit(req.file.buffer, req.file.originalname);
        articleData.coverImage = result.url;
      } catch (uploadErr) {
        console.warn(`[IMAGEKIT] Create upload failed: ${uploadErr.message}`);
        uploadWarning = 'Cover image upload failed. Article saved without cover image.';
      }
    }

    const article = await Article.create(articleData);

    // Upgrade user to writer if they are a reader
    if (req.user.role === 'reader') {
      req.user.role = 'writer';
      await req.user.save();
    }

    const response = article.toObject();
    if (uploadWarning) response.uploadWarning = uploadWarning;

    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all published articles (with pagination)
// @route   GET /api/articles
const getArticles = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { status: 'published' };

    if (req.query.tag) {
      filter.tags = req.query.tag;
    }

    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { excerpt: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const articles = await Article.find(filter)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Article.countDocuments(filter);

    res.json({
      articles,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalArticles: total,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single article by ID (owner or admin/moderator only)
// @route   GET /api/articles/:id
const getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id).populate(
      'author',
      'name avatar bio'
    );

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    // Only the author, admin, or moderator may fetch a draft by ID
    const isOwner = req.user && article.author._id.toString() === req.user._id.toString();
    const isPrivileged = req.user && ['admin', 'moderator'].includes(req.user.role);

    if (article.status !== 'published' && !isOwner && !isPrivileged) {
      return res.status(403).json({ message: 'Not authorized to view this article' });
    }

    res.json(article);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single article by slug
// @route   GET /api/articles/slug/:slug
const getArticleBySlug = async (req, res) => {
  try {
    const article = await Article.findOne({ slug: req.params.slug }).populate(
      'author',
      'name avatar bio'
    );

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    // Track view
    await View.create({
      article: article._id,
      viewer: req.user ? req.user._id : null,
    });

    article.views += 1;
    await article.save();

    res.json(article);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update article
// @route   PUT /api/articles/:id
const updateArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    if (article.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this article' });
    }

    const { title, content, excerpt, tags, status } = req.body;

    if (title) article.title = title;
    if (content) article.content = content;
    if (excerpt) article.excerpt = excerpt;
    if (tags) article.tags = tags.split(',').map((t) => t.trim());
    if (status) article.status = status;

    let updateUploadWarning = null;
    if (req.file) {
      try {
        const result = await uploadToImageKit(req.file.buffer, req.file.originalname);
        article.coverImage = result.url;
      } catch (uploadErr) {
        console.warn(`[IMAGEKIT] Update upload failed: ${uploadErr.message}`);
        updateUploadWarning = 'Cover image upload failed. Article updated without changing cover image.';
      }
    }

    await article.save();

    const response = article.toObject();
    if (updateUploadWarning) response.uploadWarning = updateUploadWarning;

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete article
// @route   DELETE /api/articles/:id
const deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    // Author, moderator, or admin can delete
    const isAuthor = article.author.toString() === req.user._id.toString();
    const isModerator = req.user.role === 'moderator';
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isModerator && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this article' });
    }

    // Delete associated comments
    await Comment.deleteMany({ article: article._id });
    // Delete associated views
    await View.deleteMany({ article: article._id });

    await article.deleteOne();
    res.json({ message: 'Article deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Like/Unlike article
// @route   PUT /api/articles/:id/like
const toggleLike = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    const userId = req.user._id;
    const likeIndex = article.likes.indexOf(userId);

    if (likeIndex === -1) {
      article.likes.push(userId);
    } else {
      article.likes.splice(likeIndex, 1);
    }

    await article.save();
    res.json({ likes: article.likes.length, isLiked: likeIndex === -1 });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user's own articles
// @route   GET /api/articles/my-articles
const getMyArticles = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const articles = await Article.find({ author: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Article.countDocuments({ author: req.user._id });

    res.json({
      articles,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalArticles: total,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createArticle,
  getArticles,
  getArticleById,
  getArticleBySlug,
  updateArticle,
  deleteArticle,
  toggleLike,
  getMyArticles,
};
