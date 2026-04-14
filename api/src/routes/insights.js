const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const insightController = require("../controllers/insightController");

// All insight routes require authentication
router.use(protect);

// @route   GET /api/insights
// @desc    Get all insights for current user
// @access  Private
router.get("/", insightController.getInsights);

// @route   POST /api/insights/generate
// @desc    Generate new AI insights
// @access  Private
router.post("/generate", insightController.generateInsights);

// @route   GET /api/insights/stats
// @desc    Get insight statistics
// @access  Private
router.get("/stats", insightController.getInsightStats);

// @route   GET /api/insights/:id
// @desc    Get single insight by ID
// @access  Private
router.get("/:id", insightController.getInsightById);

// @route   PATCH /api/insights/:id/read
// @desc    Mark insight as read
// @access  Private
router.patch("/:id/read", insightController.markAsRead);

// @route   DELETE /api/insights/:id
// @desc    Delete insight
// @access  Private
router.delete("/:id", insightController.deleteInsight);

module.exports = router;