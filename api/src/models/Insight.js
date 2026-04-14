const mongoose = require('mongoose');

const InsightSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['pattern', 'trend', 'recommendation', 'summary', 'welcome'],
    default: 'summary',
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 1000,
    trim: true
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.7
  },
  emotionTags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  timeRange: {
    type: String,
    default: '30 days'
  },
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  metadata: {
    reflectionsUsed: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reflection'
    }],
    analysisVersion: {
      type: String,
      default: '1.0.0'
    },
    processingTime: {
      type: Number,
      default: 0
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: () => new Date(+new Date() + 90 * 24 * 60 * 60 * 1000) // 90 days
  }
});

// Indexes for efficient queries
InsightSchema.index({ user: 1, createdAt: -1 });
InsightSchema.index({ user: 1, type: 1 });
InsightSchema.index({ user: 1, isRead: 1 });
InsightSchema.index({ user: 1, priority: 1 });
InsightSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Virtual for formatted date
InsightSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString();
});

// Ensure virtuals are included in JSON output
InsightSchema.set('toJSON', { virtuals: true });
InsightSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Insight', InsightSchema);