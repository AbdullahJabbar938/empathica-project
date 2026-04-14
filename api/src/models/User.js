// api/src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'admin', 'counselor'],
      default: 'student',
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '',
    },
    streak: {
      type: Number,
      default: 0,
    },
    reflectionCount: {
      type: Number,
      default: 0,
    },
    journalCount: {
      type: Number,
      default: 0,
    },
    lastLogin: {
      type: Date,
      default: Date.now,
    },
    lastBackup: {
      type: Date,
    },
    preferences: {
      theme: {
        type: String,
        enum: ['light', 'dark', 'auto'],
        default: 'auto',
      },
      notifications: {
        type: Boolean,
        default: true,
      },
      emailUpdates: {
        type: Boolean,
        default: true,
      },
      privacyLevel: {
        type: String,
        enum: ['public', 'private', 'anonymous'],
        default: 'public',
      },
    },
    settings: {
      theme: {
        type: String,
        enum: ['light', 'dark', 'auto'],
        default: 'auto',
      },
      notifications: {
        email: { type: Boolean, default: true },
        push: { type: Boolean, default: true },
      },
    },
    achievements: [
      {
        type: String,
      },
    ],
    stats: {
      totalReflections: { type: Number, default: 0 },
      totalJournals: { type: Number, default: 0 },
      averageSentiment: { type: Number, default: 0 },
      topEmotions: [
        {
          emotion: String,
          count: Number,
        },
      ],
    },
  },
  {
    timestamps: true,
  }
);

// ===== MIDDLEWARE =====

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Sync preferences with settings for backward compatibility
userSchema.pre('save', function (next) {
  if (this.preferences) {
    this.settings = {
      theme: this.preferences.theme,
      notifications: {
        email: this.preferences.emailUpdates,
        push: this.preferences.notifications,
      },
    };
  }
  next();
});

// ===== METHODS =====

// Method to generate JWT token
userSchema.methods.getSignedJwtToken = function () {
  return jwt.sign(
    {
      id: this._id,
      email: this.email,
      role: this.role,
    },
    process.env.JWT_SECRET || 'empathica_jwt_secret_2024',
    {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    }
  );
};

// Method to compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to get user data without password
userSchema.methods.getUserData = function () {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    avatar: this.avatar,
    bio: this.bio,
    phone: this.phone,
    streak: this.streak,
    reflectionCount: this.reflectionCount,
    journalCount: this.journalCount,
    lastLogin: this.lastLogin,
    lastBackup: this.lastBackup,
    preferences: this.preferences || {
      theme: this.settings?.theme || 'auto',
      notifications: this.settings?.notifications?.push ?? true,
      emailUpdates: this.settings?.notifications?.email ?? true,
      privacyLevel: 'public',
    },
    settings: this.settings || {
      theme: this.preferences?.theme || 'auto',
      notifications: {
        email: this.preferences?.emailUpdates ?? true,
        push: this.preferences?.notifications ?? true,
      },
    },
    achievements: this.achievements || [],
    stats: this.stats || {
      totalReflections: this.reflectionCount || 0,
      totalJournals: this.journalCount || 0,
      averageSentiment: 0,
      topEmotions: [],
    },
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

// Method to update user statistics
userSchema.methods.updateStats = async function () {
  this.reflectionCount = (this.reflectionCount || 0) + 1;

  const now = new Date();
  const lastLoginDate = this.lastLogin ? new Date(this.lastLogin) : null;

  if (lastLoginDate) {
    const dayDiff = Math.floor((now - lastLoginDate) / (1000 * 60 * 60 * 24));

    if (dayDiff === 1) {
      this.streak = (this.streak || 0) + 1;
    } else if (dayDiff > 1) {
      this.streak = 1;
    }
  } else {
    this.streak = 1;
  }

  this.lastLogin = now;
  await this.save();

  return this.getUserData();
};

// ===== STATICS =====

// Find user by email with password
userSchema.statics.findByEmailWithPassword = async function (email) {
  return await this.findOne({ email: email.toLowerCase().trim() }).select('+password');
};

// Check if email exists
userSchema.statics.emailExists = async function (email) {
  const user = await this.findOne({ email: email.toLowerCase().trim() });
  return !!user;
};

const User = mongoose.model('User', userSchema);

module.exports = User;