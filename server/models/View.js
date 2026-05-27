const mongoose = require('mongoose');

const viewSchema = new mongoose.Schema({
  article: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Article',
    required: true,
  },
  viewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  viewedAt: {
    type: Date,
    default: Date.now,
  },
});

viewSchema.index({ article: 1, viewedAt: -1 });

module.exports = mongoose.model('View', viewSchema);
