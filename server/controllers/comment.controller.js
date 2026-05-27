const Comment = require('../models/Comment');

// @desc    Create a comment
// @route   POST /api/comments
const createComment = async (req, res) => {
  try {
    const { content, articleId, parentCommentId } = req.body;

    const comment = await Comment.create({
      content,
      article: articleId,
      author: req.user._id,
      parentComment: parentCommentId || null,
    });

    await comment.populate('author', 'name avatar');

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get comments for an article
// @route   GET /api/comments/article/:articleId
const getArticleComments = async (req, res) => {
  try {
    const comments = await Comment.find({
      article: req.params.articleId,
      parentComment: null,
    })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 });

    // Get replies for each comment
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await Comment.find({ parentComment: comment._id })
          .populate('author', 'name avatar')
          .sort({ createdAt: 1 });
        return { ...comment.toObject(), replies };
      })
    );

    res.json(commentsWithReplies);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isModerator = req.user.role === 'moderator';
    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isModerator && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    // Delete replies if this is a parent comment
    await Comment.deleteMany({ parentComment: comment._id });
    await comment.deleteOne();

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { createComment, getArticleComments, deleteComment };
