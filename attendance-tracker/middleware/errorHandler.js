/**
 * Error Handling Middleware
 * Centralized error handling for consistent API responses
 */

/**
 * Custom application error class
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error('Error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    statusCode: err.statusCode
  });

  // PostgreSQL errors
  if (err.code === '23505') {
    // Unique constraint violation
    const field = err.detail?.match(/Key \((.*?)\)/)?.[1] || 'field';
    error = new AppError(`Duplicate value for ${field}`, 409);
  } else if (err.code === '23503') {
    // Foreign key constraint violation
    error = new AppError('Referenced record does not exist', 400);
  } else if (err.code === '23502') {
    // Not null constraint violation
    const field = err.column || 'required field';
    error = new AppError(`${field} is required`, 400);
  } else if (err.code === '22P02') {
    // Invalid text representation
    error = new AppError('Invalid data format', 400);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      details: err.detail 
    })
  });
};

/**
 * 404 Not Found handler
 */
const notFound = (req, res, next) => {
  const error = new AppError(`Route not found: ${req.originalUrl}`, 404);
  next(error);
};

/**
 * Async handler wrapper
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  AppError,
  errorHandler,
  notFound,
  asyncHandler
};
