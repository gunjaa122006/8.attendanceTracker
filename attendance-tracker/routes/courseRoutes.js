const express = require('express');
const router = express.Router();
const {
  createCourse,
  getAllCourses,
  getCourseById,
  createSection,
  getCourseSections,
  enrollStudent,
  getSectionStudents,
  updateCourse
} = require('../controllers/courseController');
const { validateCourse, validateId, validatePagination } = require('../middleware/validator');
const { body } = require('express-validator');

/**
 * Course and Section Management Routes
 */

// Create new course
router.post('/', validateCourse, createCourse);

// Get all courses with filters
router.get('/', validatePagination, getAllCourses);

// Get course by ID
router.get('/:id', validateId, getCourseById);

// Update course
router.put('/:id', validateId, updateCourse);

// Create section for a course
router.post('/:id/sections', [
  validateId,
  body('section_name').trim().notEmpty().withMessage('Section name is required'),
  body('faculty_id').optional().isInt().withMessage('Invalid faculty ID'),
  body('max_students').optional().isInt({ min: 1 }).withMessage('Max students must be positive')
], createSection);

// Get all sections for a course
router.get('/:id/sections', validateId, getCourseSections);

// Enroll student in section
router.post('/sections/:sectionId/enroll', [
  body('student_id').isInt({ min: 1 }).withMessage('Valid student ID is required')
], enrollStudent);

// Get all students in a section
router.get('/sections/:sectionId/students', getSectionStudents);

module.exports = router;
