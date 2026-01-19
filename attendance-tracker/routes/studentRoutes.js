const express = require('express');
const router = express.Router();
const {
  createStudent,
  getAllStudents,
  getStudentById,
  getStudentByEnrollment,
  updateStudent,
  deleteStudent
} = require('../controllers/studentController');
const { validateStudent, validateId, validatePagination } = require('../middleware/validator');

/**
 * Student Management Routes
 */

// Create new student
router.post('/', validateStudent, createStudent);

// Get all students with pagination and filters
router.get('/', validatePagination, getAllStudents);

// Get student by enrollment number
router.get('/enrollment/:enrollmentNumber', getStudentByEnrollment);

// Get student by ID
router.get('/:id', validateId, getStudentById);

// Update student
router.put('/:id', validateId, updateStudent);

// Delete student (soft delete)
router.delete('/:id', validateId, deleteStudent);

module.exports = router;
