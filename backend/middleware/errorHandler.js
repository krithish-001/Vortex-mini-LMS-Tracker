/**
 * Centralized error-handling middleware.
 * Must be registered LAST in Express (after all routes).
 *
 * Handles:
 * - Mongoose CastError (invalid ObjectId) → 400
 * - Mongoose ValidationError              → 422
 * - Mongoose duplicate key error (11000)  → 409
 * - Everything else                       → 500
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Invalid MongoDB ObjectId (e.g., /api/courses/not-an-id)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for field: ${err.path}`;
  }

  // Mongoose schema validation failure
  if (err.name === 'ValidationError') {
    statusCode = 422;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // MongoDB duplicate key (unique index violation)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue).join(', ');
    message = `Duplicate value for field(s): ${field}`;
  }

  // Log unexpected server errors with stack trace in development
  if (statusCode === 500 && process.env.NODE_ENV !== 'production') {
    console.error('❌ Server Error:', err.stack);
  }

  res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
