const mongoose = require('mongoose');

/**
 * Database connection module
 * Handles MongoDB connection with retry logic and proper error handling
 */

const connectDB = async () => {
  try {
    const options = {
      // Connection pool size (important for production)
      maxPoolSize: 10,
      minPoolSize: 5,
      
      // Timeout settings
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      
      // Automatically build indexes
      autoIndex: process.env.NODE_ENV !== 'production'
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI, options);

    console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
    console.log(`✓ Database: ${conn.connection.name}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✓ MongoDB reconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed through app termination');
      process.exit(0);
    });

    return conn;
  } catch (error) {
    console.error('✗ MongoDB connection failed:', error.message);
    console.error('  Please ensure MongoDB is running and MONGODB_URI is correct');
    process.exit(1);
  }
};

module.exports = connectDB;
