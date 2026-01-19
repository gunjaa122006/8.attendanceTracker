/**
 * Request Validation Middleware
 * Validates and sanitizes incoming requests
 */

const { isValidUrl, isInternalUrl } = require('../utils/urlUtils');
const { AppError } = require('./errorHandler');

/**
 * Validate URL creation request body
 */
const validateUrlCreation = (req, res, next) => {
  const { url, redirectType } = req.body;

  // Check if URL is provided
  if (!url) {
    return next(new AppError('URL is required', 400));
  }

  // Check URL type
  if (typeof url !== 'string') {
    return next(new AppError('URL must be a string', 400));
  }

  // Trim whitespace
  req.body.url = url.trim();

  // Check URL length
  if (req.body.url.length > 2048) {
    return next(new AppError('URL exceeds maximum length of 2048 characters', 400));
  }

  if (req.body.url.length < 10) {
    return next(new AppError('URL is too short to be valid', 400));
  }

  // Validate URL format and security
  if (!isValidUrl(req.body.url)) {
    return next(new AppError('Invalid URL format or potentially unsafe URL', 400));
  }

  // Check for internal/localhost URLs (optional security measure)
  if (isInternalUrl(req.body.url)) {
    return next(new AppError('Cannot shorten internal or localhost URLs', 403));
  }

  // Validate redirect type if provided
  if (redirectType !== undefined) {
    if (![301, 302].includes(redirectType)) {
      return next(new AppError('Redirect type must be 301 or 302', 400));
    }
  }

  next();
};

/**
 * Validate short code parameter
 */
const validateShortCode = (req, res, next) => {
  const { shortCode } = req.params;

  if (!shortCode) {
    return next(new AppError('Short code is required', 400));
  }

  // Validate short code format (alphanumeric, 6-10 characters)
  const shortCodeRegex = /^[a-zA-Z0-9]{6,10}$/;
  if (!shortCodeRegex.test(shortCode)) {
    return next(new AppError('Invalid short code format', 400));
  }

  next();
};

/**
 * Sanitize request body to prevent NoSQL injection
 */
const sanitizeBody = (req, res, next) => {
  // Remove any MongoDB operators from request body
  const sanitize = (obj) => {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }

    for (const key in obj) {
      if (key.startsWith('$')) {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    }
    return obj;
  };

  req.body = sanitize(req.body);
  next();
};

module.exports = {
  validateUrlCreation,
  validateShortCode,
  sanitizeBody
};
