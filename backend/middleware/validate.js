const { param, body, validationResult } = require('express-validator');
const mongoose = require('mongoose');

/**
 * Helper function to handle validation errors.
 */
const validateResults = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      })),
      message: errors.array()[0].msg // Support simpler error handlers by sending the first error message
    });
  }
  next();
};

/**
 * Validates that a string is a valid MongoDB ObjectId.
 */
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

/**
 * Middleware: validate GET /api/courses/:id
 */
const courseId = [
  param('id')
    .custom(isValidObjectId)
    .withMessage('Invalid or missing course ID'),
  validateResults
];

/**
 * Middleware: validate GET|DELETE /api/progress/:userId/:courseId
 */
const progressParams = [
  param('userId')
    .trim()
    .notEmpty()
    .withMessage('userId is required'),
  param('courseId')
    .custom(isValidObjectId)
    .withMessage('Invalid or missing courseId'),
  validateResults
];

/**
 * Middleware: validate PUT /api/progress/:userId/:moduleId
 * Body must contain: { completed: boolean, courseId: string }
 * Optional: { watchedSeconds: number }
 */
const updateProgressBody = [
  param('userId')
    .trim()
    .notEmpty()
    .withMessage('userId is required'),
  param('moduleId')
    .custom(isValidObjectId)
    .withMessage('Invalid or missing moduleId'),
  body('completed')
    .isBoolean()
    .withMessage("'completed' must be a boolean"),
  body('courseId')
    .custom(isValidObjectId)
    .withMessage('Invalid or missing courseId in body'),
  body('watchedSeconds')
    .optional()
    .isFloat({ min: 0 })
    .withMessage("'watchedSeconds' must be a non-negative number")
    .toFloat(),
  validateResults
];

/**
 * Middleware: validate PUT /api/progress/:userId/:moduleId/watch
 * Body must contain: { courseId: string, watchedSeconds: number }
 */
const watchPositionBody = [
  param('userId')
    .trim()
    .notEmpty()
    .withMessage('userId is required'),
  param('moduleId')
    .custom(isValidObjectId)
    .withMessage('Invalid or missing moduleId'),
  body('courseId')
    .custom(isValidObjectId)
    .withMessage('Invalid or missing courseId in body'),
  body('watchedSeconds')
    .isFloat({ min: 0 })
    .withMessage("'watchedSeconds' must be a non-negative number")
    .toFloat(),
  validateResults
];

module.exports = {
  courseId,
  progressParams,
  updateProgressBody,
  watchPositionBody
};
