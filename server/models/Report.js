const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      enum: ['spam', 'harassment', 'inappropriate', 'misinformation', 'other'],
    },
    description: {
      type: String,
      maxlength: 500,
    },
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'dismissed'],
      default: 'pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
