// api/src/controllers/userController.js

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
exports.getUserProfile = async (req, res) => {
  try {
    const User = require("../models/User");
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('❌ getUserProfile error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateUserProfile = async (req, res) => {
  try {
    const User = require("../models/User");
    const { name, bio, preferences } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    if (name) user.name = name;
    if (bio) user.bio = bio;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };

    await user.save();

    res.status(200).json({
      success: true,
      data: user,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('❌ updateUserProfile error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUserById = async (req, res) => {
  try {
    const User = require("../models/User");
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('❌ getUserById error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user data usage
// @route   GET /api/users/data-usage
// @access  Private
exports.getDataUsage = async (req, res) => {
  try {
    const Reflection = require("../models/Reflection");
    
    const userId = req.user.id;
    const reflectionCount = await Reflection.countDocuments({ user: userId });
    
    // Rough estimate: each reflection ~0.1 MB
    const storageUsed = reflectionCount * 0.1;
    
    res.status(200).json({
      success: true,
      data: {
        storageUsed: Number(storageUsed.toFixed(2)),
        storageLimit: 10, // 10 MB limit
        lastBackup: new Date().toISOString(),
        totalEntries: reflectionCount
      }
    });
  } catch (error) {
    console.error('❌ getDataUsage error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Export user data
// @route   GET /api/users/export
// @access  Private
exports.exportData = async (req, res) => {
  try {
    const { format = 'json' } = req.query;
    const userId = req.user.id;
    
    const User = require("../models/User");
    const Reflection = require("../models/Reflection");
    const Insight = require("../models/Insight");
    
    const user = await User.findById(userId).select('-password');
    const reflections = await Reflection.find({ user: userId });
    const insights = await Insight.find({ user: userId });
    
    const exportData = {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        streak: user.streak || 0,
        reflectionCount: reflections.length
      },
      reflections: reflections.map(r => ({
        id: r._id,
        text: r.text,
        emotionLabel: r.emotionLabel,
        emotionScore: r.emotionScore,
        tags: r.tags,
        createdAt: r.createdAt
      })),
      insights: insights.map(i => ({
        id: i._id,
        title: i.title,
        content: i.content,
        type: i.type,
        createdAt: i.createdAt
      })),
      exportedAt: new Date().toISOString()
    };
    
    if (format.toLowerCase() === 'csv') {
      // Simple CSV conversion (you might want a proper CSV library)
      const csv = convertToCSV(exportData);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=empathica-data.csv');
      return res.send(csv);
    }
    
    // Default to JSON
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=empathica-data.json');
    res.status(200).json(exportData);
    
  } catch (error) {
    console.error('❌ exportData error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete user account
// @route   DELETE /api/users/account
// @access  Private
exports.deleteAccount = async (req, res) => {
  try {
    const User = require("../models/User");
    const Reflection = require("../models/Reflection");
    const Insight = require("../models/Insight");
    
    const userId = req.user.id;
    
    // Delete all user data
    await Reflection.deleteMany({ user: userId });
    await Insight.deleteMany({ user: userId });
    await User.findByIdAndDelete(userId);
    
    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('❌ deleteAccount error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Helper function for CSV conversion
function convertToCSV(data) {
  // Simple CSV conversion - flatten the data
  const rows = [];
  
  // Add user info
  rows.push('=== USER DATA ===');
  rows.push(`Name,${data.user.name}`);
  rows.push(`Email,${data.user.email}`);
  rows.push(`Role,${data.user.role}`);
  rows.push(`Member Since,${data.user.createdAt}`);
  rows.push(`Reflections Count,${data.user.reflectionCount}`);
  rows.push('');
  
  // Add reflections
  rows.push('=== REFLECTIONS ===');
  rows.push('ID,Text,Emotion,Score,Tags,Created At');
  data.reflections.forEach(r => {
    rows.push(`${r.id},"${r.text.replace(/"/g, '""')}",${r.emotionLabel},${r.emotionScore},"${r.tags.join('|')}",${r.createdAt}`);
  });
  rows.push('');
  
  // Add insights
  rows.push('=== INSIGHTS ===');
  rows.push('ID,Title,Content,Type,Created At');
  data.insights.forEach(i => {
    rows.push(`${i.id},"${i.title.replace(/"/g, '""')}","${i.content.replace(/"/g, '""')}",${i.type},${i.createdAt}`);
  });
  
  return rows.join('\n');
}