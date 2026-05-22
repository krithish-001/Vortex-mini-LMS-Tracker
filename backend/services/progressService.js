const UserProgress = require('../models/UserProgress');

/**
 * Fetch progress document for a user in a specific course.
 * Returns a default empty structure if none exists (idempotent first visit).
 *
 * @param {string} userId
 * @param {string} courseId
 * @returns {Promise<Object>}
 */
const getProgress = async (userId, courseId) => {
  let progress = await UserProgress.findOne({ userId, courseId }).lean();
  if (!progress) {
    progress = { userId, courseId, completedModules: [] };
  }
  return progress;
};

/**
 * Update lesson completion status for a module in a user's course progress.
 *
 * @param {string} userId
 * @param {string} moduleId
 * @param {Object} updateDetails
 * @param {boolean} updateDetails.completed
 * @param {string} updateDetails.courseId
 * @param {number} [updateDetails.watchedSeconds]
 * @returns {Promise<Object>} The updated progress document
 */
const updateProgress = async (userId, moduleId, { completed, courseId, watchedSeconds }) => {
  let progress = await UserProgress.findOne({ userId, courseId });
  if (!progress) {
    progress = new UserProgress({ userId, courseId, completedModules: [] });
  }

  const existingEntry = progress.completedModules.find(
    (m) => m.moduleId.toString() === moduleId
  );

  if (completed) {
    if (existingEntry) {
      existingEntry.completedAt = existingEntry.completedAt || new Date();
      if (watchedSeconds !== undefined) {
        existingEntry.watchedSeconds = watchedSeconds;
        existingEntry.lastWatchedAt = new Date();
      }
    } else {
      progress.completedModules.push({
        moduleId,
        completedAt: new Date(),
        watchedSeconds: watchedSeconds ?? 0,
        lastWatchedAt: new Date(),
      });
    }
  } else {
    // completed: false -> remove the module entry
    progress.completedModules = progress.completedModules.filter(
      (m) => m.moduleId.toString() !== moduleId
    );
  }

  await progress.save();
  return progress;
};

/**
 * Persist the current video playback position silently without completing the module.
 *
 * @param {string} userId
 * @param {string} moduleId
 * @param {Object} watchDetails
 * @param {string} watchDetails.courseId
 * @param {number} watchDetails.watchedSeconds
 * @returns {Promise<Object>} The updated progress document
 */
const saveWatchPosition = async (userId, moduleId, { courseId, watchedSeconds }) => {
  let progress = await UserProgress.findOne({ userId, courseId });
  if (!progress) {
    progress = new UserProgress({ userId, courseId, completedModules: [] });
  }

  const existingEntry = progress.completedModules.find(
    (m) => m.moduleId.toString() === moduleId
  );

  if (existingEntry) {
    existingEntry.watchedSeconds = watchedSeconds;
    existingEntry.lastWatchedAt = new Date();
  } else {
    // Create watch-only record with completedAt: null
    progress.completedModules.push({
      moduleId,
      completedAt: null,
      watchedSeconds,
      lastWatchedAt: new Date(),
    });
  }

  await progress.save();
  return progress;
};

/**
 * Remove/delete a progress document entirely (Reset Progress behavior).
 * Returns an empty progress layout so the client can synchronize instantly.
 *
 * @param {string} userId
 * @param {string} courseId
 * @returns {Promise<Object>} Clean empty progress representation
 */
const resetProgress = async (userId, courseId) => {
  await UserProgress.findOneAndDelete({ userId, courseId });
  return { userId, courseId, completedModules: [] };
};

module.exports = {
  getProgress,
  updateProgress,
  saveWatchPosition,
  resetProgress,
};
