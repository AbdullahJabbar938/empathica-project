const Reflection = require("../models/Reflection");
const Insight = require("../models/Insight");
const axios = require("axios");

// AI Service configuration
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";
const AI_API_KEY = process.env.AI_API_KEY || "empathica_ai_secret_key";

// @desc    Get AI-generated insights
// @route   GET /api/insights
// @access  Private
exports.getInsights = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 20, type, isRead, priority } = req.query;
    
    let query = { user: userId };
    if (type && type !== 'all') query.type = type;
    if (isRead !== undefined) query.isRead = isRead === 'true';
    if (priority && priority !== 'all') query.priority = priority;
    
    const insights = await Insight.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    const total = await Insight.countDocuments({ user: userId });
    const unread = await Insight.countDocuments({ user: userId, isRead: false });
    
    // Count by type for statistics
    const typeStats = await Insight.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        insights,
        stats: {
          total,
          unread,
          byType: typeStats
        }
      }
    });
    
  } catch (error) {
    console.error('❌ getInsights error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Generate new AI insights
// @route   POST /api/insights/generate
// @access  Private
exports.generateInsights = async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = 30 } = req.body; // days to analyze
    
    // Get recent reflections
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - timeRange);
    
    const reflections = await Reflection.find({
      user: userId,
      date: { $gte: startDate }
    }).sort({ date: -1 });
    
    if (reflections.length < 3) {
      return res.status(400).json({
        success: false,
        error: `Need at least 3 reflections to generate insights. You have ${reflections.length}.`
      });
    }
    
    // Check for existing insights in the same time range
    const existingInsights = await Insight.find({
      user: userId,
      timeRange: `${timeRange} days`,
      createdAt: { $gte: startDate }
    });
    
    if (existingInsights.length >= 5) {
      return res.status(400).json({
        success: false,
        error: "You already have recent insights. Generate again in a few days."
      });
    }
    
    // Try AI service first
    let aiInsights = [];
    let usedFallback = false;
    
    try {
      const response = await axios.post(
        `${AI_SERVICE_URL}/insights/generate`,
        {
          reflections: reflections.map(r => ({
            id: r._id,
            text: r.text,
            emotion: r.emotionLabel,
            score: r.emotionScore,
            sentiment: r.sentiment,
            tags: r.tags,
            date: r.date
          })),
          timeRange: `${timeRange} days`
        },
        {
          headers: {
            "Authorization": `Bearer ${AI_API_KEY}`,
            "Content-Type": "application/json"
          },
          timeout: 15000
        }
      );
      aiInsights = response.data.insights;
    } catch (aiError) {
      console.warn("⚠️ AI service unavailable, using fallback insights:", aiError.message);
      aiInsights = generateFallbackInsights(reflections, timeRange);
      usedFallback = true;
    }
    
    // Save insights to database
    const savedInsights = [];
    for (const insight of aiInsights) {
      // Check if similar insight already exists
      const exists = await Insight.findOne({
        user: userId,
        title: insight.title,
        createdAt: { $gte: startDate }
      });
      
      if (!exists) {
        const newInsight = await Insight.create({
          user: userId,
          type: insight.type,
          title: insight.title,
          content: insight.content,
          confidence: insight.confidence || 0.7,
          emotionTags: insight.emotionTags || [],
          timeRange: `${timeRange} days`,
          priority: insight.priority || "medium",
          metadata: {
            reflectionsUsed: reflections.slice(0, 10).map(r => r._id),
            analysisVersion: usedFallback ? "fallback-1.0" : "ai-1.0"
          }
        });
        savedInsights.push(newInsight);
      }
    }
    
    res.status(201).json({
      success: true,
      data: savedInsights,
      message: `${savedInsights.length} new insights generated`,
      source: usedFallback ? "fallback" : "ai"
    });
    
  } catch (error) {
    console.error('❌ generateInsights error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get insight statistics
// @route   GET /api/insights/stats
// @access  Private
exports.getInsightStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const total = await Insight.countDocuments({ user: userId });
    const unread = await Insight.countDocuments({ user: userId, isRead: false });
    
    const byType = await Insight.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    
    const byPriority = await Insight.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    
    const recent = await Insight.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.status(200).json({
      success: true,
      data: {
        total,
        unread,
        byType,
        byPriority,
        recent
      }
    });
    
  } catch (error) {
    console.error('❌ getInsightStats error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get insight by ID
// @route   GET /api/insights/:id
// @access  Private
exports.getInsightById = async (req, res) => {
  try {
    const insight = await Insight.findOne({
      _id: req.params.id,
      user: req.user.id
    });
    
    if (!insight) {
      return res.status(404).json({ success: false, error: "Insight not found" });
    }
    
    res.status(200).json({ success: true, data: insight });
  } catch (error) {
    console.error('❌ getInsightById error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Mark insight as read
// @route   PATCH /api/insights/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    const insight = await Insight.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isRead: true },
      { new: true }
    );
    
    if (!insight) {
      return res.status(404).json({ success: false, error: "Insight not found" });
    }
    
    res.status(200).json({ success: true, data: insight });
  } catch (error) {
    console.error('❌ markAsRead error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete insight
// @route   DELETE /api/insights/:id
// @access  Private
exports.deleteInsight = async (req, res) => {
  try {
    const insight = await Insight.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    
    if (!insight) {
      return res.status(404).json({ success: false, error: "Insight not found" });
    }
    
    res.status(200).json({ success: true, message: "Insight deleted" });
  } catch (error) {
    console.error('❌ deleteInsight error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// ========================
// FALLBACK INSIGHT GENERATOR (When AI service is unavailable)
// ========================
function generateFallbackInsights(reflections, timeRange) {
  const insights = [];
  const emotionCounts = {};
  const tagCounts = {};
  const dailyScores = {};
  
  reflections.forEach(r => {
    // Count emotions
    const emotion = r.emotionLabel || 'neutral';
    emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    
    // Count tags
    (r.tags || []).forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
    
    // Track daily scores for trend analysis
    const dateKey = new Date(r.date).toDateString();
    if (!dailyScores[dateKey]) {
      dailyScores[dateKey] = [];
    }
    dailyScores[dateKey].push(r.emotionScore || 0.5);
  });
  
  // Calculate daily averages
  const dailyAverages = Object.entries(dailyScores).map(([date, scores]) => ({
    date,
    avgScore: scores.reduce((a, b) => a + b, 0) / scores.length
  }));
  
  // Find dominant emotion
  let dominantEmotion = "neutral";
  let maxCount = 0;
  Object.entries(emotionCounts).forEach(([emotion, count]) => {
    if (count > maxCount) {
      maxCount = count;
      dominantEmotion = emotion;
    }
  });
  
  // Insight 1: Dominant emotion pattern
  if (dominantEmotion !== "neutral" && maxCount > reflections.length * 0.3) {
    const percentage = Math.round(maxCount / reflections.length * 100);
    let recommendation = "";
    
    switch (dominantEmotion) {
      case "stress":
        recommendation = "Consider incorporating 5-minute mindfulness breaks into your daily routine.";
        break;
      case "anxiety":
        recommendation = "Try deep breathing exercises when feeling anxious. The 4-7-8 technique can help.";
        break;
      case "sadness":
        recommendation = "Reach out to a friend or counselor. You don't have to go through this alone.";
        break;
      case "joy":
        recommendation = "Great! Keep doing what makes you happy and consider sharing it with others.";
        break;
      default:
        recommendation = "Continue journaling to better understand what triggers this emotion.";
    }
    
    insights.push({
      type: "pattern",
      title: `You often feel ${dominantEmotion}`,
      content: `${dominantEmotion.charAt(0).toUpperCase() + dominantEmotion.slice(1)} appears in ${percentage}% of your reflections. ${recommendation}`,
      confidence: 0.75,
      emotionTags: [dominantEmotion],
      priority: dominantEmotion === "stress" || dominantEmotion === "anxiety" ? "high" : "medium"
    });
  }
  
  // Insight 2: Trend analysis
  if (dailyAverages.length >= 7) {
    const recent = dailyAverages.slice(-7);
    const older = dailyAverages.slice(0, -7);
    
    const recentAvg = recent.reduce((sum, d) => sum + d.avgScore, 0) / recent.length;
    const olderAvg = older.length > 0 ? older.reduce((sum, d) => sum + d.avgScore, 0) / older.length : recentAvg;
    
    const change = recentAvg - olderAvg;
    
    if (Math.abs(change) > 0.1) {
      const trend = change > 0 ? "improving" : "declining";
      const direction = change > 0 ? "improved by" : "declined by";
      const percentage = Math.abs(Math.round(change * 100));
      
      insights.push({
        type: "trend",
        title: trend === "improving" ? "Your emotional wellbeing is improving" : "Notice a change in your emotions",
        content: `Your emotional scores have ${direction} ${percentage}% in the last 7 days. ${trend === "improving" ? "Keep up the great work!" : "Consider reaching out for support or trying new coping strategies."}`,
        confidence: 0.7,
        emotionTags: [trend === "improving" ? "positive" : "alert"],
        priority: trend === "declining" ? "high" : "medium"
      });
    }
  }
  
  // Insight 3: Consistency insight
  if (reflections.length >= 5) {
    insights.push({
      type: "summary",
      title: "Consistent journaling habit",
      content: `You've written ${reflections.length} reflections in the last ${timeRange} days. Regular journaling is linked to better emotional awareness and reduced stress.`,
      confidence: 0.8,
      emotionTags: ["habit", "consistency"],
      priority: "low"
    });
  }
  
  // Insight 4: Tag-based insight
  const frequentTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  
  if (frequentTags.length > 0) {
    insights.push({
      type: "recommendation",
      title: "Topics you write about most",
      content: `You frequently mention: ${frequentTags.map(t => t[0]).join(", ")}. Try exploring these themes in more depth or setting goals related to them.`,
      confidence: 0.65,
      emotionTags: frequentTags.map(t => t[0]),
      priority: "low"
    });
  }
  
  // Insight 5: Welcome insight if no others
  if (insights.length === 0) {
    insights.push({
      type: "welcome",
      title: "Welcome to Empathica!",
      content: "You're doing great! Continue writing reflections to unlock personalized insights about your emotional patterns and wellbeing.",
      confidence: 0.5,
      emotionTags: ["welcome", "motivation"],
      priority: "low"
    });
  }
  
  // Limit to 5 insights
  return insights.slice(0, 5);
}