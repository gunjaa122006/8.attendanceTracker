require('dotenv').config();
const express = require('express');
const connectDB = require('./config/database');
const urlRoutes = require('./routes/urlRoutes');
const redirectRoutes = require('./routes/redirectRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { globalLimiter } = require('./middleware/rateLimiter');

/**
 * URL Shortener Service - Main Server File
 * Production-ready Express application with MongoDB
 */

// Initialize Express app
const app = express();

// Trust proxy (important for rate limiting behind reverse proxies like Nginx)
app.set('trust proxy', 1);

// Body parser middleware
app.use(express.json({ limit: '10kb' })); // Limit body size to prevent DoS
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Apply global rate limiter to all requests
app.use(globalLimiter);

// Request logging middleware (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('user-agent')
    });
    next();
  });
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'URL Shortener Service is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API documentation endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'URL Shortener API',
    version: '1.0.0',
    endpoints: {
      'POST /api/shorten': 'Create a short URL',
      'GET /:shortCode': 'Redirect to original URL',
      'GET /api/urls': 'Get all URLs (paginated)',
      'GET /api/urls/:shortCode': 'Get URL metadata',
      'DELETE /api/urls/:shortCode': 'Deactivate URL',
      'GET /api/stats': 'Get statistics',
      'GET /health': 'Health check'
    },
    documentation: 'See README.md for detailed API documentation'
  });
});

// Mount routes
app.use('/api', urlRoutes); // API routes
app.use('/', redirectRoutes); // Redirect routes (must be last to avoid conflicts)

// 404 handler
app.use(notFound);

// Global error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start listening
    const server = app.listen(PORT, () => {
      console.log(`\n🚀 Server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Base URL: ${process.env.BASE_URL || `http://localhost:${PORT}`}`);
      console.log(`\n✓ Ready to shorten URLs!\n`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log('\nSIGINT received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Only start server if this file is run directly
if (require.main === module) {
  startServer();
}

module.exports = app;
