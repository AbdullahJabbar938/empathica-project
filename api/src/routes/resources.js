const express = require("express");
const router = express.Router();

const resourceController = require("../controllers/resourceController");
const { protect, admin } = require("../middleware/auth");

// ========================
// PUBLIC ROUTES
// ========================

// @route   GET /api/resources
// @desc    Get all resources with filters
// @access  Public
router.get("/", resourceController.getResources);

// @route   GET /api/resources/categories
// @desc    Get all resource categories
// @access  Public
router.get("/categories", resourceController.getCategories);

// @route   GET /api/resources/:id
// @desc    Get single resource by ID
// @access  Public
router.get("/:id", resourceController.getResourceById);

// @route   POST /api/resources/:id/view
// @desc    Increment resource view count
// @access  Public
router.post("/:id/view", resourceController.incrementViewCount);

// ========================
// PRIVATE USER ROUTES
// ========================

// @route   GET /api/resources/user/bookmarks
// @desc    Get user's bookmarked resources
// @access  Private
router.get("/user/bookmarks", protect, resourceController.getBookmarks);

// @route   POST /api/resources/:id/bookmark
// @desc    Bookmark a resource
// @access  Private
router.post("/:id/bookmark", protect, resourceController.bookmarkResource);

// @route   DELETE /api/resources/:id/bookmark
// @desc    Remove bookmark
// @access  Private
router.delete("/:id/bookmark", protect, resourceController.removeBookmark);

// ========================
// ADMIN ROUTES
// ========================

// @route   POST /api/resources
// @desc    Create new resource
// @access  Private/Admin
router.post("/", protect, admin, resourceController.createResource);

// @route   PUT /api/resources/:id
// @desc    Update resource
// @access  Private/Admin
router.put("/:id", protect, admin, resourceController.updateResource);

// @route   DELETE /api/resources/:id
// @desc    Delete resource
// @access  Private/Admin
router.delete("/:id", protect, admin, resourceController.deleteResource);

module.exports = router;