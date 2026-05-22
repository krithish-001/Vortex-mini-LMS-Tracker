const progressService = require('../services/progressService');

/**
 * GET /api/progress/:userId/:courseId
 * Fetch the user's current completion status for a course.
 */
const getProgress = async (req, res, next) => {
  try {
    const { userId, courseId } = req.params;
    const progress = await progressService.getProgress(userId, courseId);
    res.status(200).json({ success: true, data: progress });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/progress/:userId/:moduleId
 * Mark a specific module as completed (or un-complete it).
 */
const updateProgress = async (req, res, next) => {
  try {
    const { userId, moduleId } = req.params;
    const { completed, courseId, watchedSeconds } = req.body;
    const progress = await progressService.updateProgress(userId, moduleId, {
      completed,
      courseId,
      watchedSeconds,
    });
    res.status(200).json({ success: true, data: progress });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/progress/:userId/:moduleId/watch
 * Save watch position silently.
 */
const saveWatchPosition = async (req, res, next) => {
  try {
    const { userId, moduleId } = req.params;
    const { courseId, watchedSeconds } = req.body;
    const progress = await progressService.saveWatchPosition(userId, moduleId, {
      courseId,
      watchedSeconds,
    });
    res.status(200).json({ success: true, data: progress });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/progress/:userId/:courseId
 * Reset all progress for a user's course.
 */
const resetProgress = async (req, res, next) => {
  try {
    const { userId, courseId } = req.params;
    const progress = await progressService.resetProgress(userId, courseId);
    res.status(200).json({
      success: true,
      message: 'Progress reset successfully',
      data: progress,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProgress, updateProgress, saveWatchPosition, resetProgress };
