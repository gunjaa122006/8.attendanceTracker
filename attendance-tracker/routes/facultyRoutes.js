const express = require('express');
const router = express.Router();
const {
  createFaculty,
  getAllFaculty,
  getFacultyById,
  updateFaculty,
  deleteFaculty
} = require('../controllers/facultyController');
const { validateFaculty, validateId, validatePagination } = require('../middleware/validator');

/**
 * Faculty Management Routes
 */

// Create new faculty
router.post('/', validateFaculty, createFaculty);

// Get all faculty with pagination and filters
router.get('/', validatePagination, getAllFaculty);

// Get faculty by ID
router.get('/:id', validateId, getFacultyById);

// Update faculty
router.put('/:id', validateId, updateFaculty);

// Delete faculty (soft delete)
router.delete('/:id', validateId, deleteFaculty);

module.exports = router;
