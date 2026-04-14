const mongoose = require("mongoose");

const reflectionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 30,
      maxlength: 8000,
    },
    tags: [
      {
        type: String,
        trim: true,
        maxlength: 50,
      },
    ],
    emotionLabel: {
      type: String,
      default: "neutral",
      enum: [
        "joy",
        "sadness",
        "anger",
        "fear",
        "surprise",
        "love",
        "neutral",
        "stress",
        "anxiety",
        "unavailable",
      ],
    },
    emotionScore: {
      type: Number,
      default: 0.5,
      min: 0,
      max: 1,
    },
    sentiment: {
      type: String,
      default: "neutral",
      enum: ["positive", "negative", "neutral"],
    },
    confidence: {
      type: Number,
      default: 0.5,
      min: 0,
      max: 1,
    },
    analysisVersion: {
      type: String,
      default: "v1.0",
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    metadata: {
      analysisSource: { type: String, default: "unknown" },
      processingTime: { type: Number, default: 0 },

      quickSummary: { type: String, default: "" },

      themes: [{ type: String, default: [] }],
      triggers: [{ type: String, default: [] }],
      summary: { type: String, default: "" },
      insights: [{ type: String, default: [] }],
      suggestions: [{ type: String, default: [] }],
      riskLevel: {
        type: String,
        default: "low",
        enum: ["low", "moderate", "high"],
      },
      followUpPrompt: { type: String, default: "" },
      moderationFlagged: { type: Boolean, default: false },

      createdAt: { type: Date, default: Date.now },
      reanalyzedAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
  }
);

// Helpful indexes
reflectionSchema.index({ user: 1, date: -1 });
reflectionSchema.index({ user: 1, emotionLabel: 1 });
reflectionSchema.index({ user: 1, text: 1 });
reflectionSchema.index({ text: "text", tags: "text" });

module.exports = mongoose.model("Reflection", reflectionSchema);