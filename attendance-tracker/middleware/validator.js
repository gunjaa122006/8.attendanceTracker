const { body, param, query, validationResult } = require('express-validator');
const { AppError } = require('./errorHandler');

/**
 * Middleware to check validation results
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg).join(', ');
    return next(new AppError(errorMessages, 400));
  }
  next();
};

/**
 * Student validation rules
 */
const validateStudent = [
  body('enrollment_number')
    .trim()
    .notEmpty().withMessage('Enrollment number is required')
    .isLength({ max: 20 }).withMessage('Enrollment number cannot exceed 20 characters'),
  body('first_name')
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters'),
  body('last_name')
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
  body('program')
    .trim()
    .notEmpty().withMessage('Program is required'),
  body('semester')
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
  validate
];

/**
 * Faculty validation rules
 */
const validateFaculty = [
  body('employee_id')
    .trim()
    .notEmpty().withMessage('Employee ID is required')
    .isLength({ max: 20 }).withMessage('Employee ID cannot exceed 20 characters'),
  body('first_name')
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ max: 50 }).withMessage('First name cannot exceed 50 characters'),
  body('last_name')
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isLength({ max: 50 }).withMessage('Last name cannot exceed 50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),
  body('department')
    .trim()
    .notEmpty().withMessage('Department is required'),
  validate
];

/**
 * Course validation rules
 */
const validateCourse = [
  body('course_code')
    .trim()
    .notEmpty().withMessage('Course code is required')
    .isLength({ max: 20 }).withMessage('Course code cannot exceed 20 characters'),
  body('course_name')
    .trim()
    .notEmpty().withMessage('Course name is required')
    .isLength({ max: 200 }).withMessage('Course name cannot exceed 200 characters'),
  body('credits')
    .isInt({ min: 1 }).withMessage('Credits must be a positive integer'),
  body('department')
    .trim()
    .notEmpty().withMessage('Department is required'),
  body('semester')
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
  body('academic_year')
    .trim()
    .notEmpty().withMessage('Academic year is required')
    .matches(/^\d{4}-\d{2}$/).withMessage('Academic year must be in format YYYY-YY'),
  validate
];

/**
 * Lecture session validation rules
 */
const validateLectureSession = [
  body('section_id')
    .isInt({ min: 1 }).withMessage('Valid section ID is required'),
  body('lecture_date')
    .isISO8601().withMessage('Invalid date format (use YYYY-MM-DD)'),
  body('lecture_time')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/).withMessage('Invalid time format (use HH:MM)'),
  body('duration_minutes')
    .optional()
    .isInt({ min: 15, max: 180 }).withMessage('Duration must be between 15 and 180 minutes'),
  body('lecture_type')
    .optional()
    .isIn(['theory', 'practical', 'tutorial']).withMessage('Lecture type must be theory, practical, or tutorial'),
  validate
];

/**
 * Attendance marking validation rules
 */
const validateAttendance = [
  body('lecture_id')
    .isInt({ min: 1 }).withMessage('Valid lecture ID is required'),
  body('attendanceRecords')
    .isArray({ min: 1 }).withMessage('Attendance records must be a non-empty array'),
  body('attendanceRecords.*.student_id')
    .isInt({ min: 1 }).withMessage('Valid student ID is required'),
  body('attendanceRecords.*.status')
    .isIn(['present', 'absent']).withMessage('Status must be either present or absent'),
  validate
];

/**
 * Attendance correction validation rules
 */
const validateCorrection = [
  body('attendance_id')
    .isInt({ min: 1 }).withMessage('Valid attendance ID is required'),
  body('new_status')
    .isIn(['present', 'absent']).withMessage('Status must be either present or absent'),
  body('reason')
    .trim()
    .notEmpty().withMessage('Reason for correction is required')
    .isLength({ min: 10 }).withMessage('Reason must be at least 10 characters'),
  body('corrected_by')
    .isInt({ min: 1 }).withMessage('Valid faculty ID is required'),
  validate
];

/**
 * ID parameter validation
 */
const validateId = [
  param('id')
    .isInt({ min: 1 }).withMessage('Invalid ID format'),
  validate
];

/**
 * Pagination validation
 */
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  validate
];

module.exports = {
  validateStudent,
  validateFaculty,
  validateCourse,
  validateLectureSession,
  validateAttendance,
  validateCorrection,
  validateId,
  validatePagination
};
