const Resource = require("../models/Resource");

// @desc    Get all resources with filters
// @route   GET /api/resources
// @access  Public
exports.getResources = async (req, res) => {
  try {
    const { 
      category, 
      type, 
      search, 
      emotion,
      universitySpecific,
      limit = 20,
      page = 1,
      sortBy = 'viewCount'
    } = req.query;
    
    let query = {};
    
    // Apply filters
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (type) {
      query.type = type;
    }
    
    if (emotion) {
      query.emotion = emotion;
    }
    
    if (universitySpecific !== undefined) {
      query.universitySpecific = universitySpecific === 'true';
    }
    
    // Text search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Determine sort order
    let sort = {};
    switch (sortBy) {
      case 'viewCount':
        sort = { viewCount: -1 };
        break;
      case 'newest':
        sort = { createdAt: -1 };
        break;
      case 'oldest':
        sort = { createdAt: 1 };
        break;
      case 'title':
        sort = { title: 1 };
        break;
      default:
        sort = { viewCount: -1 };
    }
    
    const resources = await Resource.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    
    const total = await Resource.countDocuments(query);
    
    // Get unique categories for filter options
    const categories = await Resource.distinct('category');
    const emotions = await Resource.distinct('emotion');
    const types = await Resource.distinct('type');
    
    res.status(200).json({
      success: true,
      data: resources,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      },
      filters: {
        categories,
        emotions,
        types
      }
    });
    
  } catch (error) {
    console.error('❌ getResources error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to fetch resources' 
    });
  }
};

// @desc    Get resource by ID
// @route   GET /api/resources/:id
// @access  Public
exports.getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ 
        success: false, 
        error: "Resource not found" 
      });
    }
    
    res.status(200).json({
      success: true,
      data: resource
    });
    
  } catch (error) {
    console.error('❌ getResourceById error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to fetch resource' 
    });
  }
};

// @desc    Get all resource categories
// @route   GET /api/resources/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = await Resource.distinct('category');
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => ({
        name: category,
        count: await Resource.countDocuments({ category })
      }))
    );
    
    res.status(200).json({
      success: true,
      data: categoriesWithCount
    });
    
  } catch (error) {
    console.error('❌ getCategories error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to fetch categories' 
    });
  }
};

// @desc    Increment resource view count
// @route   POST /api/resources/:id/view
// @access  Public
exports.incrementViewCount = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    );
    
    if (!resource) {
      return res.status(404).json({ 
        success: false, 
        error: "Resource not found" 
      });
    }
    
    res.status(200).json({
      success: true,
      data: { viewCount: resource.viewCount }
    });
    
  } catch (error) {
    console.error('❌ incrementViewCount error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to update view count' 
    });
  }
};

// @desc    Bookmark a resource
// @route   POST /api/resources/:id/bookmark
// @access  Private
exports.bookmarkResource = async (req, res) => {
  try {
    const userId = req.user.id;
    const resourceId = req.params.id;
    
    // Check if resource exists
    const resource = await Resource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ 
        success: false, 
        error: "Resource not found" 
      });
    }
    
    // In a real implementation, you'd have a UserBookmarks collection
    // For now, we'll simulate by updating the resource
    // You should create a separate Bookmark model for this
    
    res.status(200).json({
      success: true,
      message: "Resource bookmarked successfully"
    });
    
  } catch (error) {
    console.error('❌ bookmarkResource error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to bookmark resource' 
    });
  }
};

// @desc    Get user's bookmarked resources
// @route   GET /api/resources/user/bookmarks
// @access  Private
exports.getBookmarks = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // In a real implementation, fetch from Bookmark model
    // For now, return empty array
    
    res.status(200).json({
      success: true,
      data: []
    });
    
  } catch (error) {
    console.error('❌ getBookmarks error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to fetch bookmarks' 
    });
  }
};

// @desc    Remove bookmark
// @route   DELETE /api/resources/:id/bookmark
// @access  Private
exports.removeBookmark = async (req, res) => {
  try {
    const userId = req.user.id;
    const resourceId = req.params.id;
    
    // In a real implementation, delete from Bookmark model
    
    res.status(200).json({
      success: true,
      message: "Bookmark removed successfully"
    });
    
  } catch (error) {
    console.error('❌ removeBookmark error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to remove bookmark' 
    });
  }
};

// ========================
// ADMIN FUNCTIONS
// ========================

// @desc    Create new resource
// @route   POST /api/resources
// @access  Private/Admin
exports.createResource = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      type,
      url,
      emotion,
      duration,
      universitySpecific,
      tags,
      imageUrl,
      phone,
      email,
      hours
    } = req.body;
    
    // Validate required fields
    if (!title || !description || !category || !type || !url) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: title, description, category, type, url"
      });
    }
    
    const resource = await Resource.create({
      title,
      description,
      category,
      type,
      url,
      emotion,
      duration,
      universitySpecific: universitySpecific || false,
      tags: tags || [],
      imageUrl,
      phone,
      email,
      hours,
      createdBy: req.user.id
    });
    
    res.status(201).json({
      success: true,
      data: resource,
      message: "Resource created successfully"
    });
    
  } catch (error) {
    console.error('❌ createResource error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to create resource' 
    });
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private/Admin
exports.updateResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!resource) {
      return res.status(404).json({ 
        success: false, 
        error: "Resource not found" 
      });
    }
    
    res.status(200).json({
      success: true,
      data: resource,
      message: "Resource updated successfully"
    });
    
  } catch (error) {
    console.error('❌ updateResource error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to update resource' 
    });
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private/Admin
exports.deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ 
        success: false, 
        error: "Resource not found" 
      });
    }
    
    res.status(200).json({
      success: true,
      message: "Resource deleted successfully"
    });
    
  } catch (error) {
    console.error('❌ deleteResource error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to delete resource' 
    });
  }
};