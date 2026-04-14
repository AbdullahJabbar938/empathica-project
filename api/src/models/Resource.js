const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 500,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['crisis', 'university', 'counseling', 'meditation', 'coping', 'wellness', 'academic', 'community', 'productivity', 'breathing', 'self_help'],
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['article', 'service', 'technique', 'guide', 'exercise', 'group', 'hotline', 'app'],
    default: 'article'
  },
  url: {
    type: String,
    required: true
  },
  emotion: {
    type: String,
    enum: ['stress', 'anxiety', 'sadness', 'anger', 'loneliness', 'overwhelmed', 'tired', 'neutral', 'joy'],
    index: true
  },
  duration: {
    type: String,
    default: '10 min'
  },
  universitySpecific: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  imageUrl: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    default: ''
  },
  hours: {
    type: String,
    default: ''
  },
  viewCount: {
    type: Number,
    default: 0
  },
  bookmarkCount: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for search
ResourceSchema.index({ title: 'text', description: 'text', tags: 'text' });
ResourceSchema.index({ category: 1, type: 1 });
ResourceSchema.index({ emotion: 1 });
ResourceSchema.index({ universitySpecific: 1 });
ResourceSchema.index({ viewCount: -1 });

// Virtual for formatted URL
ResourceSchema.virtual('formattedUrl').get(function() {
  if (!this.url) return '#';
  return this.url.startsWith('http') ? this.url : `https://${this.url}`;
});

// Ensure virtuals are included
ResourceSchema.set('toJSON', { virtuals: true });
ResourceSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Resource', ResourceSchema);