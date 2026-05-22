const Course = require('../models/Course');
const Module = require('../models/Module');

/**
 * Fetch a single course with its modules populated and sorted by `order` ascending.
 * Throws a clean error if the course is not found.
 *
 * @param {string} courseId
 * @returns {Promise<Object>} The populated course object
 */
const getCourseById = async (courseId) => {
  const course = await Course.findById(courseId).populate('modules').lean();
  
  if (!course) {
    const error = new Error('Course not found');
    error.status = 404;
    throw error;
  }

  // Sort modules in memory securely by order ascending
  course.modules = (course.modules || []).sort((a, b) => a.order - b.order);

  return course;
};

module.exports = {
  getCourseById,
};
