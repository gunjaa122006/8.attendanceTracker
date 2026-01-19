require('dotenv').config();
const express = require('express');
const { testConnection } = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Import routes
const studentRoutes = require('./routes/studentRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const courseRoutes = require('./routes/courseRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

/**
 * Attendance Tracker API - Main Server File
 * Industry-ready attendance management system for CHARUSAT University
 */

// Initialize Express app
const app = express();

// Trust proxy (important for rate limiting behind reverse proxies)
app.set('trust proxy', 1);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  next();
});

// CORS middleware (configure as needed)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Request logging middleware (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`, {
      ip: req.ip,
      body: req.method !== 'GET' ? req.body : undefined
    });
    next();
  });
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Attendance Tracker API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API documentation endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CHARUSAT University Attendance Tracker API',
    version: '1.0.0',
    institution: 'CHARUSAT University',
    endpoints: {
      students: {
        'POST /api/students': 'Create student',
        'GET /api/students': 'Get all students (paginated)',
        'GET /api/students/:id': 'Get student by ID',
        'GET /api/students/enrollment/:number': 'Get student by enrollment number',
        'PUT /api/students/:id': 'Update student',
        'DELETE /api/students/:id': 'Deactivate student'
      },
      faculty: {
        'POST /api/faculty': 'Create faculty',
        'GET /api/faculty': 'Get all faculty (paginated)',
        'GET /api/faculty/:id': 'Get faculty by ID',
        'PUT /api/faculty/:id': 'Update faculty',
        'DELETE /api/faculty/:id': 'Deactivate faculty'
      },
      courses: {
        'POST /api/courses': 'Create course',
        'GET /api/courses': 'Get all courses (paginated)',
        'GET /api/courses/:id': 'Get course by ID',
        'POST /api/courses/:id/sections': 'Create section',
        'GET /api/courses/:id/sections': 'Get course sections',
        'POST /api/courses/sections/:sectionId/enroll': 'Enroll student',
        'GET /api/courses/sections/:sectionId/students': 'Get section students'
      },
      attendance: {
        'POST /api/attendance/lectures': 'Create lecture session',
        'GET /api/attendance/lectures': 'Get lectures',
        'POST /api/attendance/mark': 'Mark attendance (bulk)',
        'GET /api/attendance/lecture/:lectureId': 'Get lecture attendance',
        'GET /api/attendance/student/:studentId': 'Get student attendance summary',
        'GET /api/attendance/section/:sectionId/summary': 'Get section attendance summary',
        'POST /api/attendance/correct': 'Correct attendance',
        'GET /api/attendance/corrections': 'Get corrections log'
      },
      system: {
        'GET /health': 'Health check',
        'GET /': 'API documentation'
      }
    },
    documentation: 'See README.md for detailed API documentation and examples'
  });
});

// Mount API routes
app.use('/api/students', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/attendance', attendanceRoutes);

// 404 handler
app.use(notFound);

// Global error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    // Test database connection
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('\n❌ Cannot start server without database connection');
      console.error('Please ensure PostgreSQL is running and configured correctly\n');
      process.exit(1);
    }

    // Start listening
    const server = app.listen(PORT, () => {
      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║     CHARUSAT University Attendance Tracker API            ║');
      console.log('╚════════════════════════════════════════════════════════════╝');
      console.log(`\n🚀 Server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 API URL: http://localhost:${PORT}`);
      console.log(`📊 Database: ${process.env.DB_NAME}`);
      console.log(`\n✓ Ready to track attendance!\n`);
      console.log('📖 API Documentation: http://localhost:' + PORT);
      console.log('💚 Health Check: http://localhost:' + PORT + '/health\n');
    });

    // Graceful shutdown handlers
    const gracefulShutdown = (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Only start server if this file is run directly
if (require.main === module) {
  startServer();
}

module.exports = app;
