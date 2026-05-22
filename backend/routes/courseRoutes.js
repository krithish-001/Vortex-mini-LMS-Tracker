const express = require('express');
const router = express.Router();
const { getCourse } = require('../controllers/courseController');
const validate = require('../middleware/validate');

// GET /api/courses/:id — fetch course with populated, ordered modules
router.get('/:id', validate.courseId, getCourse);

module.exports = router;
