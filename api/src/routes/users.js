const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const userController = require('../controllers/userController');
const userSettingsController = require('../controllers/userSettingsController');

// Debug: Check if all controller functions are imported correctly
console.log('🔍 User Controller Functions:');
console.log('  • getUserProfile:', typeof userController.getUserProfile);
console.log('  • updateUserProfile:', typeof userController.updateUserProfile);
console.log('  • getUserById:', typeof userController.getUserById);
console.log('  • getDataUsage:', typeof userController.getDataUsage);
console.log('  • exportData:', typeof userController.exportData);
console.log('  • deleteAccount:', typeof userController.deleteAccount);
console.log('  • getUserSettings:', typeof userSettingsController.getUserSettings);
console.log('  • updateUserSettings:', typeof userSettingsController.updateUserSettings);
console.log('  • updateNotifications:', typeof userSettingsController.updateNotifications);
console.log('  • updatePrivacySettings:', typeof userSettingsController.updatePrivacySettings);

// Verify all required functions exist
const requiredFunctions = [
  'getUserProfile',
  'updateUserProfile', 
  'getUserById',
  'getDataUsage',
  'exportData',
  'deleteAccount'
];

requiredFunctions.forEach(fn => {
  if (typeof userController[fn] !== 'function') {
    console.error(`❌ CRITICAL ERROR: ${fn} is not a function in userController`);
    process.exit(1);
  }
});

// Verify settings controller functions
const settingsFunctions = [
  'getUserSettings',
  'updateUserSettings',
  'updateNotifications',
  'updatePrivacySettings'
];

settingsFunctions.forEach(fn => {
  if (typeof userSettingsController[fn] !== 'function') {
    console.warn(`⚠️ Warning: ${fn} is not available in userSettingsController`);
  }
});

// All routes require authentication
router.use(protect);

// ========================
// PROFILE ROUTES
// ========================

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', userController.getUserProfile);

// @route   PUT /api/users/profile
// @desc    Update current user profile
// @access  Private
router.put('/profile', userController.updateUserProfile);

// ========================
// SETTINGS ROUTES
// ========================

// @route   GET /api/users/settings
// @desc    Get user settings (theme, notifications, privacy)
// @access  Private
router.get('/settings', userSettingsController.getUserSettings);

// @route   PUT /api/users/settings
// @desc    Update user settings
// @access  Private
router.put('/settings', userSettingsController.updateUserSettings);

// @route   PUT /api/users/notifications
// @desc    Update notification preferences
// @access  Private
router.put('/notifications', userSettingsController.updateNotifications);

// @route   PUT /api/users/privacy
// @desc    Update privacy settings
// @access  Private
router.put('/privacy', userSettingsController.updatePrivacySettings);

// ========================
// DATA MANAGEMENT ROUTES
// ========================

// @route   GET /api/users/data-usage
// @desc    Get user data usage statistics
// @access  Private
router.get('/data-usage', userController.getDataUsage);

// @route   GET /api/users/export
// @desc    Export user data (JSON or CSV)
// @access  Private
router.get('/export', userController.exportData);

// @route   DELETE /api/users/account
// @desc    Delete user account and all associated data
// @access  Private
router.delete('/account', userController.deleteAccount);

// ========================
// ADMIN ROUTES
// ========================

// @route   GET /api/users/:id
// @desc    Get specific user by ID (admin only)
// @access  Private/Admin
router.get('/:id', admin, userController.getUserById);

// @route   GET /api/users/
// @desc    Get all users (admin only)
// @access  Private/Admin
router.get('/', admin, async (req, res) => {
  try {
    const User = require('../models/User');
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;