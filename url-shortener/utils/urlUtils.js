const { customAlphabet } = require('nanoid');
const validator = require('validator');
const Url = require('../models/Url');

/**
 * URL Utilities Module
 * Contains collision-resistant short code generation and URL validation
 */

// Custom alphabet: alphanumeric without ambiguous characters (0, O, I, l)
const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const nanoid = customAlphabet(alphabet, parseInt(process.env.SHORT_CODE_LENGTH) || 7);

/**
 * Generate a unique short code
 * Uses collision detection with retry logic
 * 
 * Collision Probability:
 * - With 7 characters from 57-character alphabet: 57^7 = ~1.9 trillion combinations
 * - At 1M URLs, collision probability < 0.00001%
 * 
 * @param {number} maxRetries - Maximum number of generation attempts
 * @returns {Promise<string>} - Unique short code
 * @throws {Error} - If unable to generate unique code after maxRetries
 */
const generateShortCode = async (maxRetries = 5) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const shortCode = nanoid();
    
    // Check for collision in database
    const existing = await Url.findOne({ shortCode });
    
    if (!existing) {
      return shortCode;
    }
    
    console.warn(`Collision detected for ${shortCode}, attempt ${attempt}/${maxRetries}`);
  }
  
  throw new Error('Failed to generate unique short code after maximum retries');
};

/**
 * Validate URL format and security
 * Prevents XSS, open redirect, and protocol-based attacks
 * 
 * @param {string} url - URL to validate
 * @returns {boolean} - True if URL is valid and safe
 */
const isValidUrl = (url) => {
  // Basic format validation
  if (!validator.isURL(url, {
    protocols: ['http', 'https'],
    require_protocol: true,
    require_valid_protocol: true,
    allow_underscores: true
  })) {
    return false;
  }

  // Security checks
  const lowerUrl = url.toLowerCase();
  
  // Prevent JavaScript protocol injection
  if (lowerUrl.startsWith('javascript:') || 
      lowerUrl.startsWith('data:') ||
      lowerUrl.startsWith('vbscript:')) {
    return false;
  }
  
  // Prevent file protocol
  if (lowerUrl.startsWith('file:')) {
    return false;
  }
  
  // Additional XSS patterns
  if (lowerUrl.includes('<script') || 
      lowerUrl.includes('onerror=') ||
      lowerUrl.includes('onclick=')) {
    return false;
  }
  
  return true;
};

/**
 * Normalize URL for duplicate detection
 * Standardizes URLs to prevent duplicate entries for the same resource
 * 
 * Normalization rules:
 * - Convert to lowercase (domain only)
 * - Remove trailing slashes
 * - Remove default ports (80 for HTTP, 443 for HTTPS)
 * - Sort query parameters alphabetically
 * - Remove fragment identifiers (#)
 * 
 * @param {string} url - URL to normalize
 * @returns {string} - Normalized URL
 */
const normalizeUrl = (url) => {
  try {
    const urlObj = new URL(url);
    
    // Normalize hostname to lowercase
    urlObj.hostname = urlObj.hostname.toLowerCase();
    
    // Remove default ports
    if ((urlObj.protocol === 'http:' && urlObj.port === '80') ||
        (urlObj.protocol === 'https:' && urlObj.port === '443')) {
      urlObj.port = '';
    }
    
    // Sort query parameters
    const params = Array.from(urlObj.searchParams.entries())
      .sort((a, b) => a[0].localeCompare(b[0]));
    urlObj.search = new URLSearchParams(params).toString();
    
    // Remove fragment
    urlObj.hash = '';
    
    // Remove trailing slash from pathname (except root)
    if (urlObj.pathname !== '/' && urlObj.pathname.endsWith('/')) {
      urlObj.pathname = urlObj.pathname.slice(0, -1);
    }
    
    return urlObj.toString();
  } catch (error) {
    // If URL parsing fails, return original (validation will catch it)
    return url;
  }
};

/**
 * Sanitize URL to prevent XSS in redirects
 * @param {string} url - URL to sanitize
 * @returns {string} - Sanitized URL
 */
const sanitizeUrl = (url) => {
  return validator.escape(url);
};

/**
 * Check if URL is potentially an open redirect to localhost/internal IPs
 * Prevents abuse for accessing internal services
 * 
 * @param {string} url - URL to check
 * @returns {boolean} - True if URL appears to be targeting internal resources
 */
const isInternalUrl = (url) => {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    
    // Check for localhost
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return true;
    }
    
    // Check for private IP ranges
    const privateIPPatterns = [
      /^10\./,
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
      /^192\.168\./,
      /^169\.254\./ // Link-local
    ];
    
    return privateIPPatterns.some(pattern => pattern.test(hostname));
  } catch {
    return false;
  }
};

module.exports = {
  generateShortCode,
  isValidUrl,
  normalizeUrl,
  sanitizeUrl,
  isInternalUrl
};
