const express = require('express');
const router = express.Router();
const {
  createShortUrl,
  getAllUrls,
  getUrlMetadata,
  deactivateUrl,
  getStats
} = require('../controllers/urlController');
const {
  validateUrlCreation,
  validateShortCode,
  sanitizeBody
} = require('../middleware/validator');
const { createUrlLimiter } = require('../middleware/rateLimiter');

/**
 * URL Management Routes
 * 
 * All routes under /api prefix
 */

// POST /api/shorten - Create new short URL
router.post(
  '/shorten',
  sanitizeBody,
  validateUrlCreation,
  createUrlLimiter,
  createShortUrl
);

// GET /api/urls - Get all URLs with pagination
router.get('/urls', getAllUrls);

// GET /api/urls/:shortCode - Get specific URL metadata
router.get(
  '/urls/:shortCode',
  validateShortCode,
  getUrlMetadata
);

// DELETE /api/urls/:shortCode - Deactivate URL
router.delete(
  '/urls/:shortCode',
  validateShortCode,
  deactivateUrl
);

// GET /api/stats - Get overall statistics
router.get('/stats', getStats);

module.exports = router;
