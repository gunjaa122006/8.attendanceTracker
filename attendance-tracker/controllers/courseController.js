const { query } = require('../config/database');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

/**
 * @route   POST /api/courses
 * @desc    Create a new course
 * @access  Admin
 */
exports.createCourse = asyncHandler(async (req, res, next) => {
  const { course_code, course_name, credits, department, semester, academic_year } = req.body;

  const result = await query(
    `INSERT INTO courses (course_code, course_name, credits, department, semester, academic_year)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [course_code, course_name, credits, department, semester, academic_year]
  );

  res.status(201).json({
    success: true,
    message: 'Course created successfully',
    data: result.rows[0]
  });
});

/**
 * @route   GET /api/courses
 * @desc    Get all courses with filters
 * @access  Public
 */
exports.getAllCourses = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const { department, semester, academic_year } = req.query;

  let queryText = 'SELECT * FROM courses WHERE is_active = true';
  const params = [];
  let paramCount = 0;

  if (department) {
    paramCount++;
    queryText += ` AND department = $${paramCount}`;
    params.push(department);
  }

  if (semester) {
    paramCount++;
    queryText += ` AND semester = $${paramCount}`;
    params.push(semester);
  }

  if (academic_year) {
    paramCount++;
    queryText += ` AND academic_year = $${paramCount}`;
    params.push(academic_year);
  }

  queryText += ` ORDER BY course_code LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
  params.push(limit, offset);

  const [courses, countResult] = await Promise.all([
    query(queryText, params),
    query('SELECT COUNT(*) FROM courses WHERE is_active = true')
  ]);

  res.status(200).json({
    success: true,
    data: {
      courses: courses.rows,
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
 * @route   GET /api/courses/:id
 * @desc    Get single course by ID
 * @access  Public
 */
exports.getCourseById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const result = await query(
    'SELECT * FROM courses WHERE course_id = $1 AND is_active = true',
    [id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Course not found', 404));
  }

  res.status(200).json({
    success: true,
    data: result.rows[0]
  });
});

/**
 * @route   POST /api/courses/:id/sections
 * @desc    Create a section for a course
 * @access  Admin
 */
exports.createSection = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { section_name, faculty_id, max_students, room_number, schedule } = req.body;

  // Verify course exists
  const courseCheck = await query(
    'SELECT course_id FROM courses WHERE course_id = $1 AND is_active = true',
    [id]
  );

  if (courseCheck.rows.length === 0) {
    return next(new AppError('Course not found', 404));
  }

  const result = await query(
    `INSERT INTO course_sections (course_id, section_name, faculty_id, max_students, room_number, schedule)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, section_name, faculty_id, max_students, room_number, schedule]
  );

  res.status(201).json({
    success: true,
    message: 'Course section created successfully',
    data: result.rows[0]
  });
});

/**
 * @route   GET /api/courses/:id/sections
 * @desc    Get all sections for a course
 * @access  Public
 */
exports.getCourseSections = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const result = await query(
    `SELECT cs.*, c.course_name, c.course_code,
            f.first_name || ' ' || f.last_name as faculty_name
     FROM course_sections cs
     JOIN courses c ON cs.course_id = c.course_id
     LEFT JOIN faculty f ON cs.faculty_id = f.faculty_id
     WHERE cs.course_id = $1 AND cs.is_active = true
     ORDER BY cs.section_name`,
    [id]
  );

  res.status(200).json({
    success: true,
    data: result.rows
  });
});

/**
 * @route   POST /api/sections/:sectionId/enroll
 * @desc    Enroll a student in a course section
 * @access  Admin/Student
 */
exports.enrollStudent = asyncHandler(async (req, res, next) => {
  const { sectionId } = req.params;
  const { student_id } = req.body;

  // Check if section exists and has capacity
  const sectionCheck = await query(
    `SELECT cs.max_students, 
            (SELECT COUNT(*) FROM enrollments WHERE section_id = cs.section_id AND status = 'active') as current_count
     FROM course_sections cs
     WHERE cs.section_id = $1 AND cs.is_active = true`,
    [sectionId]
  );

  if (sectionCheck.rows.length === 0) {
    return next(new AppError('Section not found', 404));
  }

  const { max_students, current_count } = sectionCheck.rows[0];
  if (parseInt(current_count) >= max_students) {
    return next(new AppError('Section is full', 400));
  }

  // Enroll student
  const result = await query(
    `INSERT INTO enrollments (student_id, section_id, status)
     VALUES ($1, $2, 'active')
     RETURNING *`,
    [student_id, sectionId]
  );

  res.status(201).json({
    success: true,
    message: 'Student enrolled successfully',
    data: result.rows[0]
  });
});

/**
 * @route   GET /api/sections/:sectionId/students
 * @desc    Get all students enrolled in a section
 * @access  Faculty
 */
exports.getSectionStudents = asyncHandler(async (req, res, next) => {
  const { sectionId } = req.params;

  const result = await query(
    `SELECT s.*, e.enrollment_date, e.status as enrollment_status
     FROM students s
     JOIN enrollments e ON s.student_id = e.student_id
     WHERE e.section_id = $1 AND e.status = 'active' AND s.is_active = true
     ORDER BY s.enrollment_number`,
    [sectionId]
  );

  res.status(200).json({
    success: true,
    data: result.rows
  });
});

/**
 * @route   PUT /api/courses/:id
 * @desc    Update course information
 * @access  Admin
 */
exports.updateCourse = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { course_name, credits, department } = req.body;

  const result = await query(
    `UPDATE courses 
     SET course_name = COALESCE($1, course_name),
         credits = COALESCE($2, credits),
         department = COALESCE($3, department),
         updated_at = CURRENT_TIMESTAMP
     WHERE course_id = $4 AND is_active = true
     RETURNING *`,
    [course_name, credits, department, id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Course not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Course updated successfully',
    data: result.rows[0]
  });
});
