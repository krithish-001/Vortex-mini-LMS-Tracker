const courseService = require('../services/courseService');

/**
 * GET /api/courses/:id
 * Fetch a course with populated and sorted modules via courseService.
 */
const getCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Call the service layer to perform db lookup and module sorting
    const course = await courseService.getCourseById(id);

    res.status(200).json({ 
      success: true, 
      data: course 
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  getCourse 
};
