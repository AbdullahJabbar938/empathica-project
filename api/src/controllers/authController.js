const User = require("../models/User");
const Reflection = require("../models/Reflection");
const Insight = require("../models/Insight");

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    console.log("📝 Registration attempt:", req.body);

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide name, email and password",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "User already exists with this email",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "student",
      streak: 0,
      reflectionCount: 0,
      preferences: {
        theme: "auto",
        notifications: true,
        emailUpdates: true,
        privacyLevel: "public",
      },
    });

    const token = user.getSignedJwtToken();

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        streak: user.streak || 0,
        reflectionCount: user.reflectionCount || 0,
        bio: user.bio || "",
        preferences: user.preferences || {
          theme: "auto",
          notifications: true,
          emailUpdates: true,
          privacyLevel: "public",
        },
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error("❌ Registration error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: "Email already exists",
      });
    }

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        error: messages.join(", "),
      });
    }

    return res.status(500).json({
      success: false,
      error: "Server error during registration",
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    console.log("🔐 Login attempt:", req.body.email);

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide email and password",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = user.getSignedJwtToken();

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        streak: user.streak || 0,
        reflectionCount: user.reflectionCount || 0,
        bio: user.bio || "",
        preferences: user.preferences || {
          theme: "auto",
          notifications: true,
          emailUpdates: true,
          privacyLevel: "public",
        },
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    return res.status(500).json({
      success: false,
      error: "Server error during login",
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        streak: user.streak || 0,
        reflectionCount: user.reflectionCount || 0,
        bio: user.bio || "",
        preferences: user.preferences || {
          theme: "auto",
          notifications: true,
          emailUpdates: true,
          privacyLevel: "public",
        },
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    console.error("❌ GetMe error:", error);
    return res.status(500).json({
      success: false,
      error: "Server error",
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/update
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, preferences } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    if (name) user.name = name.trim();
    if (typeof bio === "string") user.bio = bio.trim();

    if (preferences && typeof preferences === "object") {
      user.preferences = {
        ...user.preferences,
        ...preferences,
      };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        streak: user.streak || 0,
        reflectionCount: user.reflectionCount || 0,
        bio: user.bio || "",
        preferences: user.preferences,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("❌ Update profile error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to update profile",
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: "Current password and new password are required",
      });
    }

    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Current password is incorrect",
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("❌ Change password error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to change password",
    });
  }
};

// @desc    Get user statistics
// @route   GET /api/auth/stats
// @access  Private
exports.getUserStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const reflectionCount = await Reflection.countDocuments({ user: req.user.id });
    const insightCount = await Insight.countDocuments({ user: req.user.id });

    const accountAgeMs = Date.now() - new Date(user.createdAt).getTime();
    const accountAgeDays = Math.max(
      1,
      Math.floor(accountAgeMs / (1000 * 60 * 60 * 24))
    );

    const stats = {
      reflectionCount,
      streak: user.streak || 0,
      insightsCount: insightCount,
      resourcesUsed: 0,
      accountAge: accountAgeDays,
      lastLogin: user.lastLogin || user.updatedAt,
      weeklyAverage: Number(((reflectionCount / accountAgeDays) * 7).toFixed(2)),
      achievements: user.achievements || [],
    };

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("❌ Get user stats error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to get user stats",
    });
  }
};

// @desc    Get user data usage
// @route   GET /api/auth/data-usage
// @access  Private
exports.getUserDataUsage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const reflectionCount = await Reflection.countDocuments({ user: req.user.id });
    const insightCount = await Insight.countDocuments({ user: req.user.id });

    const reflectionStorage = reflectionCount * 0.1;
    const insightStorage = insightCount * 0.05;
    const baseStorage = 0.5;

    const dataUsage = {
      storageUsed: Number((reflectionStorage + insightStorage + baseStorage).toFixed(1)),
      storageLimit: 10,
      lastBackup: user.lastBackup || user.updatedAt || new Date(),
      totalEntries: reflectionCount + insightCount,
      reflectionCount,
      insightCount,
    };

    return res.status(200).json({
      success: true,
      data: dataUsage,
    });
  } catch (error) {
    console.error("❌ Get data usage error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to get data usage",
    });
  }
};

// @desc    Export user data
// @route   GET /api/auth/export-data
// @access  Private
exports.exportUserData = async (req, res) => {
  try {
    const { format = "json" } = req.query;
    const userId = req.user.id;

    const user = await User.findById(userId).select("-password");
    const reflections = await Reflection.find({ user: userId }).sort({ date: -1 });
    const insights = await Insight.find({ user: userId }).sort({ createdAt: -1 });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const exportData = {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        preferences: user.preferences,
      },
      reflections: reflections.map((r) => ({
        id: r._id,
        text: r.text,
        emotion: r.emotionLabel,
        score: r.emotionScore,
        sentiment: r.sentiment,
        tags: r.tags,
        date: r.date,
      })),
      insights: insights.map((i) => ({
        id: i._id,
        title: i.title,
        content: i.content,
        type: i.type,
        createdAt: i.createdAt,
      })),
      summary: {
        totalReflections: reflections.length,
        totalInsights: insights.length,
        exportDate: new Date().toISOString(),
      },
    };

    if (format === "csv") {
      const csvData = convertToCSV(exportData);
      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=empathica-data.csv"
      );
      return res.send(csvData);
    }

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=empathica-data.json"
    );
    return res.json(exportData);
  } catch (error) {
    console.error("❌ Export data error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to export data",
    });
  }
};

// @desc    Delete user account
// @route   DELETE /api/auth/account
// @access  Private
exports.deleteUserAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    await Reflection.deleteMany({ user: userId });
    await Insight.deleteMany({ user: userId });
    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error("❌ Delete account error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to delete account",
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("❌ Logout error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to logout",
    });
  }
};

function convertToCSV(data) {
  const headers = ["type", "id", "content", "date"];
  const rows = [];

  data.reflections.forEach((r) => {
    rows.push([
      "reflection",
      r.id,
      `"${(r.text || "").replace(/"/g, '""')}"`,
      r.date,
    ].join(","));
  });

  data.insights.forEach((i) => {
    rows.push([
      "insight",
      i.id,
      `"${(i.content || "").replace(/"/g, '""')}"`,
      i.createdAt,
    ].join(","));
  });

  return [headers.join(","), ...rows].join("\n");
}