const Reflection = require("../models/Reflection");
const User = require("../models/User");
const mongoose = require("mongoose");

// ========================
// CONSTANTS
// ========================
const MIN_WORDS = 5;
const MIN_CHARS = 30;
const MAX_WORDS = 1200;

// ========================
// HELPERS
// ========================
const normalizeReflectionInput = (body) => {
  const text = (body.text || body.content || "").trim();
  const tags = Array.isArray(body.tags) ? body.tags : [];
  return { text, tags };
};

const calculateWordCount = (text) => {
  return text.trim().split(/\s+/).filter(Boolean).length;
};

const validateReflectionText = (text) => {
  if (!text || !text.trim()) {
    return "Reflection cannot be empty";
  }

  if (text.trim().length < MIN_CHARS) {
    return `Reflection must be at least ${MIN_CHARS} characters`;
  }

  const wordCount = calculateWordCount(text);

  if (wordCount < MIN_WORDS) {
    return `Reflection must contain at least ${MIN_WORDS} words`;
  }

  if (wordCount > MAX_WORDS) {
    return `Reflection exceeds ${MAX_WORDS} word limit`;
  }

  return "";
};

const updateUserReflectionCount = async (userId) => {
  const total = await Reflection.countDocuments({ user: userId });
  await User.findByIdAndUpdate(userId, { reflectionCount: total });
};

const calculateStreak = async (userId) => {
  const reflections = await Reflection.find({ user: userId })
    .sort({ date: -1 })
    .select("date");

  if (!reflections.length) return 0;

  const uniqueDays = [
    ...new Set(
      reflections.map((r) => {
        const d = new Date(r.date);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      })
    ),
  ].sort((a, b) => b - a);

  let streak = 0;

  if (uniqueDays.length > 0) {
    let current = uniqueDays[0];

    for (const day of uniqueDays) {
      if (day === current) {
        streak++;
        current -= 86400000;
      } else {
        break;
      }
    }
  }

  return streak;
};

// ========================
// SIMPLE ANALYSIS
// ========================
const analyzeTextLocally = (text) => {
  const value = text.toLowerCase();

  const positiveWords = [
    "happy",
    "good",
    "great",
    "amazing",
    "excellent",
    "joy",
    "love",
    "excited",
    "relaxed",
    "calm",
    "hopeful",
    "thankful",
  ];

  const negativeWords = [
    "sad",
    "bad",
    "angry",
    "upset",
    "depressed",
    "stress",
    "stressed",
    "anxious",
    "worried",
    "tired",
    "overwhelmed",
    "hopeless",
    "lonely",
  ];

  const anxietyWords = ["anxious", "worried", "panic", "afraid", "scared", "nervous"];
  const stressWords = ["stress", "stressed", "pressure", "deadline", "exam", "overwhelmed"];

  let positiveCount = 0;
  let negativeCount = 0;
  let anxietyCount = 0;
  let stressCount = 0;

  const words = value.split(/\s+/);

  for (const word of words) {
    if (positiveWords.includes(word)) positiveCount++;
    if (negativeWords.includes(word)) negativeCount++;
    if (anxietyWords.includes(word)) anxietyCount++;
    if (stressWords.includes(word)) stressCount++;
  }

  let emotion = "neutral";
  let sentiment = "neutral";
  let confidence = 0.5;

  if (anxietyCount > 0) {
    emotion = "anxiety";
    sentiment = "negative";
    confidence = 0.8;
  } else if (stressCount > 0) {
    emotion = "stress";
    sentiment = "negative";
    confidence = 0.78;
  } else if (negativeCount > positiveCount && negativeCount > 0) {
    emotion = "sadness";
    sentiment = "negative";
    confidence = 0.72;
  } else if (positiveCount > negativeCount && positiveCount > 0) {
    emotion = "joy";
    sentiment = "positive";
    confidence = 0.74;
  }

  const themes = [];
  const triggers = [];
  const insights = [];
  const suggestions = [];

  if (emotion === "stress") {
    themes.push("stress");
    triggers.push("pressure");
    insights.push("Your reflection suggests pressure or overload.");
    suggestions.push("Break today into smaller, manageable steps.");
  } else if (emotion === "anxiety") {
    themes.push("anxiety");
    triggers.push("uncertainty");
    insights.push("Your reflection suggests nervousness or worry.");
    suggestions.push("Try slowing down and focusing on one next action.");
  } else if (emotion === "sadness") {
    themes.push("low mood");
    insights.push("Your reflection suggests emotional heaviness.");
    suggestions.push("Write more about what affected you most today.");
  } else if (emotion === "joy") {
    themes.push("positive mood");
    insights.push("Your reflection suggests positive emotional energy.");
    suggestions.push("Notice what contributed to this positive feeling.");
  } else {
    themes.push("balanced mood");
    insights.push("Your reflection suggests a mixed or neutral emotional state.");
    suggestions.push("Add a little more detail about how your day felt emotionally.");
  }

  return {
    emotion,
    confidence,
    sentiment,
    summary:
      emotion === "joy"
        ? "Your reflection suggests a positive emotional tone."
        : emotion === "stress"
        ? "Your reflection suggests stress or pressure."
        : emotion === "anxiety"
        ? "Your reflection suggests worry or anxiety."
        : emotion === "sadness"
        ? "Your reflection suggests a low emotional tone."
        : "Your reflection suggests a balanced or mixed mood.",
    themes,
    triggers,
    insights,
    suggestions,
    riskLevel: "low",
    followUpPrompt: "What part of today affected you the most?",
    advancedAIAvailable: false,
    fallbackReason: "Local structured analysis was used.",
  };
};

// ========================
// CREATE REFLECTION
// ========================
exports.createReflection = async (req, res, next) => {
  try {
    const { text, tags } = normalizeReflectionInput(req.body);

    const validationError = validateReflectionText(text);
    if (validationError) {
      return res.status(400).json({
        success: false,
        error: validationError,
      });
    }

    const lastReflection = await Reflection.findOne({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    if (lastReflection && lastReflection.text.trim() === text.trim()) {
      return res.status(400).json({
        success: false,
        error: "Duplicate reflection detected",
      });
    }

    const analysis = analyzeTextLocally(text);

    const reflection = await Reflection.create({
      user: req.user.id,
      text,
      tags,
      emotionLabel: analysis.emotion,
      emotionScore: analysis.confidence,
      sentiment: analysis.sentiment,
      confidence: analysis.confidence,
      analysisVersion: "v1.0-local",
      date: new Date(),
      metadata: {
        analysisSource: "local",
        processingTime: 0,
        quickSummary: analysis.summary,
        themes: analysis.themes,
        triggers: analysis.triggers,
        summary: analysis.summary,
        insights: analysis.insights,
        suggestions: analysis.suggestions,
        riskLevel: analysis.riskLevel,
        followUpPrompt: analysis.followUpPrompt,
        moderationFlagged: false,
        createdAt: new Date(),
      },
    });

    await updateUserReflectionCount(req.user.id);
    const streak = await calculateStreak(req.user.id);
    await User.findByIdAndUpdate(req.user.id, { streak });

    res.status(201).json({
      success: true,
      data: reflection,
      analysis,
      message: "Reflection saved successfully",
    });
  } catch (error) {
    console.error("❌ Error creating reflection:", error);
    next(error);
  }
};

// ========================
// ANALYZE REFLECTION TEXT
// ========================
exports.analyzeReflectionText = async (req, res, next) => {
  try {
    const text = (req.body.text || "").trim();

    if (!text) {
      return res.status(400).json({
        success: false,
        error: "Text is required",
      });
    }

    if (text.length < 10) {
      return res.status(400).json({
        success: false,
        error: "Text must be at least 10 characters long",
      });
    }

    const analysis = analyzeTextLocally(text);

    return res.status(200).json({
      success: true,
      ...analysis,
    });
  } catch (error) {
    console.error("❌ Error analyzing reflection text:", error);
    next(error);
  }
};

// ========================
// GET ALL REFLECTIONS
// ========================
exports.getReflections = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      emotion,
      startDate,
      endDate,
      search,
    } = req.query;

    const pageNumber = parseInt(page, 10);
    const pageSize = parseInt(limit, 10);

    const query = { user: req.user.id };

    if (emotion) {
      query.emotionLabel = emotion;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (search) {
      query.$or = [
        { text: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
        { "metadata.summary": { $regex: search, $options: "i" } },
        { "metadata.themes": { $in: [new RegExp(search, "i")] } },
      ];
    }

    const reflections = await Reflection.find(query)
      .sort({ date: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    const total = await Reflection.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        data: reflections,
        items: reflections,
        reflections,
        pagination: {
          page: pageNumber,
          limit: pageSize,
          total,
          pages: Math.ceil(total / pageSize),
        },
      },
    });
  } catch (error) {
    console.error("❌ Error fetching reflections:", error);
    next(error);
  }
};

// ========================
// GET REFLECTION STATS
// ========================
exports.getReflectionStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const reflections = await Reflection.find({ user: userId }).sort({
      date: -1,
    });

    const totalReflections = reflections.length;

    const timeline = reflections.map((r) => ({
      _id: r.date,
      date: r.date,
      avgScore: r.emotionScore || 0.5,
      count: 1,
    }));

    const emotionMap = {};

    reflections.forEach((r) => {
      const emotion = r.emotionLabel || "neutral";
      if (!emotionMap[emotion]) {
        emotionMap[emotion] = { count: 0, totalScore: 0 };
      }
      emotionMap[emotion].count++;
      emotionMap[emotion].totalScore += r.emotionScore || 0.5;
    });

    const emotionDistribution = Object.keys(emotionMap).map((key) => ({
      _id: key,
      emotion: key,
      count: emotionMap[key].count,
      avgScore: emotionMap[key].totalScore / emotionMap[key].count,
    }));

    const uniqueDays = [
      ...new Set(
        reflections.map((r) => {
          const d = new Date(r.date);
          return new Date(
            d.getFullYear(),
            d.getMonth(),
            d.getDate()
          ).getTime();
        })
      ),
    ].sort((a, b) => b - a);

    let streak = 0;
    let longestStreak = 0;

    if (uniqueDays.length > 0) {
      let current = uniqueDays[0];

      for (const day of uniqueDays) {
        if (day === current) {
          streak++;
          current -= 86400000;
        } else {
          break;
        }
      }

      let temp = 1;
      longestStreak = 1;

      for (let i = 1; i < uniqueDays.length; i++) {
        if (uniqueDays[i - 1] - uniqueDays[i] === 86400000) {
          temp++;
          if (temp > longestStreak) longestStreak = temp;
        } else {
          temp = 1;
        }
      }
    }

    const lastEntry = reflections[0]?.date || null;
    const averageScore =
      reflections.length > 0
        ? reflections.reduce((sum, r) => sum + (r.emotionScore || 0.5), 0) / reflections.length
        : 0;

    const dominantEmotion =
      emotionDistribution.length > 0
        ? emotionDistribution.sort((a, b) => b.count - a.count)[0].emotion
        : "neutral";

    res.status(200).json({
      success: true,
      data: {
        totalReflections,
        timeline,
        emotionDistribution,
        streak,
        longestStreak,
        lastEntry,
        averageScore,
        dominantEmotion,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching stats:", error);
    next(error);
  }
};

// ========================
// GET SINGLE REFLECTION
// ========================
exports.getReflection = async (req, res, next) => {
  try {
    const reflection = await Reflection.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!reflection) {
      return res.status(404).json({
        success: false,
        error: "Reflection not found",
      });
    }

    res.status(200).json({
      success: true,
      data: reflection,
    });
  } catch (error) {
    console.error("❌ Error fetching reflection:", error);
    next(error);
  }
};

// ========================
// UPDATE REFLECTION
// ========================
exports.updateReflection = async (req, res, next) => {
  try {
    const { text, tags } = normalizeReflectionInput(req.body);

    const reflection = await Reflection.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!reflection) {
      return res.status(404).json({
        success: false,
        error: "Reflection not found",
      });
    }

    if (text) {
      const validationError = validateReflectionText(text);
      if (validationError) {
        return res.status(400).json({
          success: false,
          error: validationError,
        });
      }

      reflection.text = text;
      const analysis = analyzeTextLocally(text);

      reflection.emotionLabel = analysis.emotion;
      reflection.emotionScore = analysis.confidence;
      reflection.sentiment = analysis.sentiment;
      reflection.confidence = analysis.confidence;
      reflection.analysisVersion = "v1.0-local-updated";
      reflection.metadata = {
        ...(reflection.metadata || {}),
        analysisSource: "local",
        processingTime: 0,
        quickSummary: analysis.summary,
        themes: analysis.themes,
        triggers: analysis.triggers,
        summary: analysis.summary,
        insights: analysis.insights,
        suggestions: analysis.suggestions,
        riskLevel: analysis.riskLevel,
        followUpPrompt: analysis.followUpPrompt,
        reanalyzedAt: new Date(),
      };
    }

    if (Array.isArray(tags)) {
      reflection.tags = tags;
    }

    await reflection.save();

    res.status(200).json({
      success: true,
      data: reflection,
      message: "Reflection updated successfully",
    });
  } catch (error) {
    console.error("❌ Error updating reflection:", error);
    next(error);
  }
};

// ========================
// DELETE REFLECTION
// ========================
exports.deleteReflection = async (req, res, next) => {
  try {
    const reflection = await Reflection.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!reflection) {
      return res.status(404).json({
        success: false,
        error: "Reflection not found",
      });
    }

    await updateUserReflectionCount(req.user.id);
    const streak = await calculateStreak(req.user.id);
    await User.findByIdAndUpdate(req.user.id, { streak });

    res.status(200).json({
      success: true,
      message: "Reflection deleted",
    });
  } catch (error) {
    console.error("❌ Error deleting reflection:", error);
    next(error);
  }
};

// ========================
// REANALYZE REFLECTION
// ========================
exports.reanalyzeReflection = async (req, res, next) => {
  try {
    const reflection = await Reflection.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!reflection) {
      return res.status(404).json({
        success: false,
        error: "Reflection not found",
      });
    }

    const analysis = analyzeTextLocally(reflection.text);

    reflection.emotionLabel = analysis.emotion;
    reflection.emotionScore = analysis.confidence;
    reflection.sentiment = analysis.sentiment;
    reflection.confidence = analysis.confidence;
    reflection.analysisVersion = "v1.0-local-reanalyzed";
    reflection.metadata = {
      ...(reflection.metadata || {}),
      analysisSource: "local",
      processingTime: 0,
      quickSummary: analysis.summary,
      themes: analysis.themes,
      triggers: analysis.triggers,
      summary: analysis.summary,
      insights: analysis.insights,
      suggestions: analysis.suggestions,
      riskLevel: analysis.riskLevel,
      followUpPrompt: analysis.followUpPrompt,
      reanalyzedAt: new Date(),
    };

    await reflection.save();

    res.status(200).json({
      success: true,
      data: reflection,
      analysis,
      message: "Reflection reanalyzed successfully",
    });
  } catch (error) {
    console.error("❌ Error reanalyzing reflection:", error);
    next(error);
  }
};