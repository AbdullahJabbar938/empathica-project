const express = require("express");
const router = express.Router();

const {
  createReflection,
  getReflections,
  getReflection,
  updateReflection,
  deleteReflection,
  getReflectionStats,
  reanalyzeReflection,
  analyzeReflectionText,
} = require("../controllers/reflectionController");

const { protect } = require("../middleware/auth");

// IMPORTANT: specific routes first
router.post("/analyze", protect, analyzeReflectionText);
router.get("/stats", protect, getReflectionStats);
router.post("/:id/reanalyze", protect, reanalyzeReflection);

// Standard CRUD
router.post("/", protect, createReflection);
router.get("/", protect, getReflections);
router.get("/:id", protect, getReflection);
router.put("/:id", protect, updateReflection);
router.delete("/:id", protect, deleteReflection);

module.exports = router;