const mongoose = require('mongoose');

const UserSettingsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  theme: {
    type: String,
    enum: ['light', 'dark', 'auto'],
    default: 'auto'
  },
  notifications: {
    emailDigest: { type: Boolean, default: true },
    weeklyInsights: { type: Boolean, default: true },
    moodReminders: { type: Boolean, default: true },
    newResources: { type: Boolean, default: false },
    promotional: { type: Boolean, default: false },
    securityAlerts: { type: Boolean, default: true },
    systemUpdates: { type: Boolean, default: true },
    friendActivity: { type: Boolean, default: false }
  },
  privacy: {
    dataSharing: {
      type: String,
      enum: ['minimal', 'standard', 'full'],
      default: 'minimal'
    },
    researchParticipation: { type: Boolean, default: false },
    analyticsCollection: { type: Boolean, default: true },
    backupEnabled: { type: Boolean, default: true },
    autoDeleteOldData: { type: Boolean, default: false },
    dataRetentionDays: { type: Number, default: 365, min: 30, max: 730 }
  },
  preferences: {
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'UTC' },
    dateFormat: { type: String, default: 'MMM dd, yyyy' },
    weeklyReportDay: { type: Number, min: 0, max: 6, default: 0 },
    dailyReminderTime: { type: String, default: '20:00' }
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

UserSettingsSchema.index({ user: 1 });
UserSettingsSchema.index({ 'notifications.emailDigest': 1 });

module.exports = mongoose.model('UserSettings', UserSettingsSchema);