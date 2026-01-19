const express = require('express');
const router = express.Router();
const { redirectToOriginal } = require('../controllers/urlController');
const { validateShortCode } = require('../middleware/validator');

/**
 * Redirect Routes
 * 
 * These routes handle the actual URL redirection
 * Placed at root level for clean short URLs
 */

// GET /:shortCode - Redirect to original URL
router.get(
  '/:shortCode',
  validateShortCode,
  redirectToOriginal
);

module.exports = router;
