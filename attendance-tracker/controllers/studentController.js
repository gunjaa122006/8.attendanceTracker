const { query } = require('../config/database');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

/**
 * @route   POST /api/students
 * @desc    Create a new student
 * @access  Admin/Faculty
 */
exports.createStudent = asyncHandler(async (req, res, next) => {
  const { enrollment_number, first_name, last_name, email, phone, program, semester } = req.body;

  const result = await query(
    `INSERT INTO students (enrollment_number, first_name, last_name, email, phone, program, semester)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [enrollment_number, first_name, last_name, email, phone, program, semester]
  );

  res.status(201).json({
    success: true,
    message: 'Student created successfully',
    data: result.rows[0]
  });
});

/**
 * @route   GET /api/students
 * @desc    Get all students with pagination and filters
 * @access  Faculty
 */
exports.getAllStudents = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const { program, semester } = req.query;

  let queryText = 'SELECT * FROM students WHERE is_active = true';
  const params = [];
  let paramCount = 0;

  if (program) {
    paramCount++;
    queryText += ` AND program = $${paramCount}`;
    params.push(program);
  }

  if (semester) {
    paramCount++;
    queryText += ` AND semester = $${paramCount}`;
    params.push(semester);
  }

  queryText += ` ORDER BY created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
  params.push(limit, offset);

  const [students, countResult] = await Promise.all([
    query(queryText, params),
    query('SELECT COUNT(*) FROM students WHERE is_active = true')
  ]);

  res.status(200).json({
    success: true,
    data: {
      students: students.rows,
      pagination: {
        page,
        limit,
        total: parseInt(countResult.rows[0].count),
        pages: Math.ceil(countResult.rows[0].count / limit)
      }
    }
  });
});

/**
 * @route   GET /api/students/:id
 * @desc    Get single student by ID
 * @access  Faculty/Student
 */
exports.getStudentById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const result = await query(
    'SELECT * FROM students WHERE student_id = $1 AND is_active = true',
    [id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    data: result.rows[0]
  });
});

/**
 * @route   GET /api/students/enrollment/:enrollmentNumber
 * @desc    Get student by enrollment number
 * @access  Faculty/Student
 */
exports.getStudentByEnrollment = asyncHandler(async (req, res, next) => {
  const { enrollmentNumber } = req.params;

  const result = await query(
    'SELECT * FROM students WHERE enrollment_number = $1 AND is_active = true',
    [enrollmentNumber]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    data: result.rows[0]
  });
});

/**
 * @route   PUT /api/students/:id
 * @desc    Update student information
 * @access  Admin
 */
exports.updateStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { first_name, last_name, email, phone, program, semester } = req.body;

  const result = await query(
    `UPDATE students 
     SET first_name = COALESCE($1, first_name),
         last_name = COALESCE($2, last_name),
         email = COALESCE($3, email),
         phone = COALESCE($4, phone),
         program = COALESCE($5, program),
         semester = COALESCE($6, semester),
         updated_at = CURRENT_TIMESTAMP
     WHERE student_id = $7 AND is_active = true
     RETURNING *`,
    [first_name, last_name, email, phone, program, semester, id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Student updated successfully',
    data: result.rows[0]
  });
});

/**
 * @route   DELETE /api/students/:id
 * @desc    Soft delete student (mark as inactive)
 * @access  Admin
 */
exports.deleteStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const result = await query(
    'UPDATE students SET is_active = false WHERE student_id = $1 RETURNING student_id',
    [id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Student not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Student deactivated successfully'
  });
});
