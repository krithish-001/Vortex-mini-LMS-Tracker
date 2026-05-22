const mongoose = require('mongoose');

/**
 * Module Schema
 * Represents a single video lesson within a course.
 */
const moduleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Module title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Module description is required'],
      trim: true,
    },
    videoUrl: {
      type: String,
      required: [true, 'Video URL is required'],
    },
    // Controls display order in the sidebar
    order: {
      type: Number,
      required: true,
      default: 0,
    },
    // Duration in seconds
    duration: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Module', moduleSchema);
