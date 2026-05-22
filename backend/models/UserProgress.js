const mongoose = require('mongoose');

/**
 * UserProgress Schema
 * Tracks which modules a user has completed and their video watch state.
 * Bonus: includes watchedSeconds per module for video resume functionality.
 */
const userProgressSchema = new mongoose.Schema(
  {
    // Simple string userId — no auth system required for this assignment
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      trim: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course ID is required'],
    },
    // Each entry tracks completion + video position for a single module
    completedModules: [
      {
        moduleId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Module',
          required: true,
        },
        completedAt: {
          type: Date,
          default: null,
        },
        // BONUS: video resume state — seconds watched before pausing
        watchedSeconds: {
          type: Number,
          default: 0,
        },
        lastWatchedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

// Compound index to quickly look up progress for a user+course pair
userProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('UserProgress', userProgressSchema);
