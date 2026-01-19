const rateLimit = require('express-rate-limit');

/**
 * Rate Limiting Configuration
 * Prevents abuse of URL creation endpoint
 */

/**
 * Rate limiter for URL creation endpoint
 * Limits number of short URLs a single IP can create
 * 
 * Production considerations:
 * - Use Redis store for distributed rate limiting
 * - Implement different tiers for authenticated vs anonymous users
 * - Consider rate limiting based on URL similarity to prevent spam
 */
const createUrlLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // 100 requests per window
  message: {
    success: false,
    error: 'Too many URL creation requests from this IP, please try again later'
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  
  // Custom key generator (can be extended to use API keys)
  keyGenerator: (req) => {
    return req.ip || req.connection.remoteAddress;
  },
  
  // Skip rate limiting for specific IPs (e.g., trusted services)
  skip: (req) => {
    const trustedIPs = process.env.TRUSTED_IPS?.split(',') || [];
    return trustedIPs.includes(req.ip);
  }
});

/**
 * Global rate limiter for all endpoints
 * Prevents general API abuse
 */
const globalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 200, // 200 requests per minute
  message: {
    success: false,
    error: 'Too many requests from this IP, please slow down'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  createUrlLimiter,
  globalLimiter
};
