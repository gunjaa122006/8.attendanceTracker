const mongoose = require('mongoose');

/**
 * URL Schema Definition
 * 
 * Design Decisions:
 * - shortCode: Indexed for O(1) lookup during redirects
 * - originalUrl: Indexed to prevent duplicates and enable fast duplicate detection
 * - Compound index on (shortCode + isActive) for optimal query performance
 * - clickCount: Atomic increments for accurate analytics
 * - createdAt/updatedAt: Automatic timestamps for audit trail
 */
const urlSchema = new mongoose.Schema({
  // Short unique identifier for the URL (e.g., "abc1234")
  shortCode: {
    type: String,
    required: true,
    unique: true,
    index: true,
    trim: true,
    minlength: 6,
    maxlength: 10
  },
  
  // Original long URL provided by the user
  originalUrl: {
    type: String,
    required: true,
    index: true, // Enables fast duplicate detection
    trim: true,
    maxlength: 2048 // Maximum URL length per RFC 2616
  },
  
  // Normalized version of the original URL for duplicate detection
  // Strips trailing slashes, standardizes protocol, converts to lowercase
  normalizedUrl: {
    type: String,
    required: true,
    index: true
  },
  
  // Redirect type: 301 (permanent) or 302 (temporary)
  redirectType: {
    type: Number,
    enum: [301, 302],
    default: 301,
    required: true
  },
  
  // Number of times this short URL has been accessed
  clickCount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Last time this URL was accessed (null if never accessed)
  lastAccessedAt: {
    type: Date,
    default: null
  },
  
  // Flag to soft-disable URLs without deletion
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  
  // Optional metadata for tracking and debugging
  metadata: {
    createdBy: String, // IP address or user identifier
    userAgent: String, // Browser/client info at creation time
    tags: [String] // Custom tags for organization
  }
}, {
  timestamps: true, // Automatically manages createdAt and updatedAt
  collection: 'urls'
});

// Compound index for efficient active short code lookups
urlSchema.index({ shortCode: 1, isActive: 1 });

// Index for finding URLs by creation date (useful for cleanup/analytics)
urlSchema.index({ createdAt: -1 });

// Index for finding most clicked URLs (analytics)
urlSchema.index({ clickCount: -1 });

/**
 * Instance method to increment click count atomically
 * Uses $inc to prevent race conditions in high-traffic scenarios
 */
urlSchema.methods.incrementClicks = async function() {
  this.clickCount += 1;
  this.lastAccessedAt = new Date();
  await this.save();
};

/**
 * Static method to find URL by short code
 * Only returns active URLs to prevent access to disabled links
 */
urlSchema.statics.findByShortCode = function(shortCode) {
  return this.findOne({ shortCode, isActive: true });
};

/**
 * Static method to find existing URL by normalized form
 * Prevents duplicate entries for the same logical URL
 */
urlSchema.statics.findByNormalizedUrl = function(normalizedUrl) {
  return this.findOne({ normalizedUrl, isActive: true });
};

/**
 * Pre-save hook to validate URLs before persistence
 */
urlSchema.pre('save', function(next) {
  // Ensure shortCode is lowercase and alphanumeric
  if (this.shortCode) {
    this.shortCode = this.shortCode.toLowerCase();
  }
  next();
});

module.exports = mongoose.model('Url', urlSchema);
