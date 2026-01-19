const express = require('express');
const router = express.Router();
const {
  createLecture,
  getAllLectures,
  getLectureById,
  markAttendance,
  getLectureAttendance,
  getStudentAttendance,
  getSectionAttendanceSummary,
  correctAttendance,
  getCorrections
} = require('../controllers/attendanceController');
const {
  validateLectureSession,
  validateAttendance,
  validateCorrection,
  validateId,
  validatePagination
} = require('../middleware/validator');

/**
 * Lecture and Attendance Management Routes
 */

// ============ Lecture Routes ============

// Create new lecture session
router.post('/lectures', validateLectureSession, createLecture);

// Get all lectures with filters
router.get('/lectures', validatePagination, getAllLectures);

// Get lecture by ID
router.get('/lectures/:id', validateId, getLectureById);

// ============ Attendance Routes ============

// Mark attendance for a lecture (bulk)
router.post('/mark', validateAttendance, markAttendance);

// Get attendance records for a specific lecture
router.get('/lecture/:lectureId', getLectureAttendance);

// Get attendance summary for a student
router.get('/student/:studentId', getStudentAttendance);

// Get attendance summary for all students in a section
router.get('/section/:sectionId/summary', getSectionAttendanceSummary);

// ============ Correction Routes ============

// Request attendance correction
router.post('/correct', validateCorrection, correctAttendance);

// Get all corrections with filters
router.get('/corrections', validatePagination, getCorrections);

module.exports = router;
