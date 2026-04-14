const UserSettings = require("../models/UserSettings");

// @desc    Get user settings
// @route   GET /api/users/settings
// @access  Private
exports.getUserSettings = async (req, res) => {
  try {
    let settings = await UserSettings.findOne({ user: req.user.id });

    if (!settings) {
      settings = await UserSettings.create({
        user: req.user.id,
      });
    }

    return res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("❌ getUserSettings error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to get user settings",
    });
  }
};

// @desc    Update user settings
// @route   PUT /api/users/settings
// @access  Private
exports.updateUserSettings = async (req, res) => {
  try {
    const { theme, notifications, privacy, preferences } = req.body;

    let settings = await UserSettings.findOne({ user: req.user.id });

    if (!settings) {
      settings = new UserSettings({ user: req.user.id });
    }

    if (theme !== undefined) {
      settings.theme = theme;
    }

    if (notifications && typeof notifications === "object") {
      settings.notifications = {
        ...settings.notifications.toObject?.(),
        ...settings.notifications,
        ...notifications,
      };
    }

    if (privacy && typeof privacy === "object") {
      settings.privacy = {
        ...settings.privacy.toObject?.(),
        ...settings.privacy,
        ...privacy,
      };
    }

    if (preferences && typeof preferences === "object") {
      settings.preferences = {
        ...settings.preferences.toObject?.(),
        ...settings.preferences,
        ...preferences,
      };
    }

    settings.updatedAt = new Date();
    await settings.save();

    return res.status(200).json({
      success: true,
      data: settings,
      message: "Settings updated successfully",
    });
  } catch (error) {
    console.error("❌ updateUserSettings error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to update settings",
    });
  }
};

// @desc    Update notification preferences
// @route   PUT /api/users/notifications
// @access  Private
exports.updateNotifications = async (req, res) => {
  try {
    const notifications = req.body;

    let settings = await UserSettings.findOne({ user: req.user.id });

    if (!settings) {
      settings = new UserSettings({ user: req.user.id });
    }

    settings.notifications = {
      ...settings.notifications.toObject?.(),
      ...settings.notifications,
      ...notifications,
    };

    settings.updatedAt = new Date();
    await settings.save();

    return res.status(200).json({
      success: true,
      data: settings.notifications,
      message: "Notification preferences updated successfully",
    });
  } catch (error) {
    console.error("❌ updateNotifications error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to update notifications",
    });
  }
};

// @desc    Update privacy settings
// @route   PUT /api/users/privacy
// @access  Private
exports.updatePrivacySettings = async (req, res) => {
  try {
    const privacy = req.body;

    let settings = await UserSettings.findOne({ user: req.user.id });

    if (!settings) {
      settings = new UserSettings({ user: req.user.id });
    }

    settings.privacy = {
      ...settings.privacy.toObject?.(),
      ...settings.privacy,
      ...privacy,
    };

    settings.updatedAt = new Date();
    await settings.save();

    return res.status(200).json({
      success: true,
      data: settings.privacy,
      message: "Privacy settings updated successfully",
    });
  } catch (error) {
    console.error("❌ updatePrivacySettings error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to update privacy settings",
    });
  }
};