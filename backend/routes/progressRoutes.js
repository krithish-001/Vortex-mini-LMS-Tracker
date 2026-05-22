const express = require('express');
const router = express.Router();
const {
  getProgress,
  updateProgress,
  saveWatchPosition,
  resetProgress,
} = require('../controllers/progressController');
const validate = require('../middleware/validate');

// GET /api/progress/:userId/:courseId — fetch user progress for a course
router.get('/:userId/:courseId', validate.progressParams, getProgress);

// PUT /api/progress/:userId/:moduleId — mark module complete / incomplete
router.put('/:userId/:moduleId', validate.updateProgressBody, updateProgress);

// PUT /api/progress/:userId/:moduleId/watch — save video position (bonus resume)
router.put('/:userId/:moduleId/watch', validate.watchPositionBody, saveWatchPosition);

// DELETE /api/progress/:userId/:courseId — wipe all progress (Reset Progress button)
router.delete('/:userId/:courseId', validate.progressParams, resetProgress);

module.exports = router;
