const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  getUserStats,
  getUserDataUsage,
  exportUserData,
  deleteUserAccount,
  logout,
} = require("../controllers/authController");

const { protect } = require("../middleware/auth");

// ========================
// PUBLIC ROUTES
// ========================

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post("/register", register);

// @route   POST /api/auth/login
// @desc    Login user and return JWT + user
// @access  Public
router.post("/login", login);

// ========================
// HEALTH / INFO
// ========================

// @route   GET /api/auth/health
// @desc    Auth service health
// @access  Public
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Auth service is running",
    timestamp: new Date().toISOString(),
    endpoints: [
      "POST /api/auth/register",
      "POST /api/auth/login",
      "GET /api/auth/me",
      "PUT /api/auth/update",
      "PUT /api/auth/change-password",
      "GET /api/auth/stats",
      "GET /api/auth/data-usage",
      "GET /api/auth/export-data",
      "DELETE /api/auth/account",
      "POST /api/auth/logout",
    ],
  });
});

// @route   GET /api/auth/test
// @desc    Quick auth route test
// @access  Public
router.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Auth routes are working",
  });
});

// ========================
// PRIVATE ROUTES
// ========================

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get("/me", protect, getMe);

// @route   PUT /api/auth/update
// @desc    Update own profile
// @access  Private
router.put("/update", protect, updateProfile);

// @route   PUT /api/auth/change-password
// @desc    Change own password
// @access  Private
router.put("/change-password", protect, changePassword);

// @route   GET /api/auth/stats
// @desc    Get current user's stats
// @access  Private
router.get("/stats", protect, getUserStats);

// @route   GET /api/auth/data-usage
// @desc    Get current user's data usage
// @access  Private
router.get("/data-usage", protect, getUserDataUsage);

// @route   GET /api/auth/export-data
// @desc    Export current user's data
// @access  Private
router.get("/export-data", protect, exportUserData);

// @route   DELETE /api/auth/account
// @desc    Delete current user's account
// @access  Private
router.delete("/account", protect, deleteUserAccount);

// @route   POST /api/auth/logout
// @desc    Logout current user
// @access  Private
router.post("/logout", protect, logout);

module.exports = router;