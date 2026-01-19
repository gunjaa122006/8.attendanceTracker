const { query, transaction } = require('../config/database');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

/**
 * @route   POST /api/lectures
 * @desc    Create a new lecture session
 * @access  Faculty
 */
exports.createLecture = asyncHandler(async (req, res, next) => {
  const { section_id, lecture_date, lecture_time, duration_minutes, topic, lecture_type } = req.body;

  // Verify section exists
  const sectionCheck = await query(
    'SELECT section_id FROM course_sections WHERE section_id = $1 AND is_active = true',
    [section_id]
  );

  if (sectionCheck.rows.length === 0) {
    return next(new AppError('Section not found', 404));
  }

  const result = await query(
    `INSERT INTO lecture_sessions (section_id, lecture_date, lecture_time, duration_minutes, topic, lecture_type)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [section_id, lecture_date, lecture_time, duration_minutes, topic, lecture_type]
  );

  res.status(201).json({
    success: true,
    message: 'Lecture session created successfully',
    data: result.rows[0]
  });
});

/**
 * @route   GET /api/lectures
 * @desc    Get lectures with filters
 * @access  Faculty
 */
exports.getAllLectures = asyncHandler(async (req, res, next) => {
  const { section_id, start_date, end_date } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  let queryText = `
    SELECT ls.*, cs.section_name, c.course_name, c.course_code,
           f.first_name || ' ' || f.last_name as faculty_name
    FROM lecture_sessions ls
    JOIN course_sections cs ON ls.section_id = cs.section_id
    JOIN courses c ON cs.course_id = c.course_id
    LEFT JOIN faculty f ON cs.faculty_id = f.faculty_id
    WHERE 1=1
  `;
  const params = [];
  let paramCount = 0;

  if (section_id) {
    paramCount++;
    queryText += ` AND ls.section_id = $${paramCount}`;
    params.push(section_id);
  }

  if (start_date) {
    paramCount++;
    queryText += ` AND ls.lecture_date >= $${paramCount}`;
    params.push(start_date);
  }

  if (end_date) {
    paramCount++;
    queryText += ` AND ls.lecture_date <= $${paramCount}`;
    params.push(end_date);
  }

  queryText += ` ORDER BY ls.lecture_date DESC, ls.lecture_time DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
  params.push(limit, offset);

  const result = await query(queryText, params);

  res.status(200).json({
    success: true,
    data: {
      lectures: result.rows,
      pagination: {
        page,
        limit
      }
    }
  });
});

/**
 * @route   GET /api/lectures/:id
 * @desc    Get single lecture by ID
 * @access  Faculty
 */
exports.getLectureById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const result = await query(
    `SELECT ls.*, cs.section_name, c.course_name, c.course_code,
            f.first_name || ' ' || f.last_name as faculty_name
     FROM lecture_sessions ls
     JOIN course_sections cs ON ls.section_id = cs.section_id
     JOIN courses c ON cs.course_id = c.course_id
     LEFT JOIN faculty f ON cs.faculty_id = f.faculty_id
     WHERE ls.lecture_id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Lecture not found', 404));
  }

  res.status(200).json({
    success: true,
    data: result.rows[0]
  });
});

/**
 * @route   POST /api/attendance/mark
 * @desc    Mark attendance for a lecture (bulk)
 * @access  Faculty
 */
exports.markAttendance = asyncHandler(async (req, res, next) => {
  const { lecture_id, attendanceRecords, marked_by } = req.body;

  // Verify lecture exists
  const lectureCheck = await query(
    'SELECT lecture_id, section_id FROM lecture_sessions WHERE lecture_id = $1',
    [lecture_id]
  );

  if (lectureCheck.rows.length === 0) {
    return next(new AppError('Lecture not found', 404));
  }

  // Use transaction to ensure all-or-nothing attendance marking
  const result = await transaction(async (client) => {
    const markedRecords = [];

    for (const record of attendanceRecords) {
      const { student_id, status, remarks } = record;

      // Verify student is enrolled in this section
      const enrollmentCheck = await client.query(
        `SELECT e.enrollment_id FROM enrollments e
         WHERE e.student_id = $1 AND e.section_id = $2 AND e.status = 'active'`,
        [student_id, lectureCheck.rows[0].section_id]
      );

      if (enrollmentCheck.rows.length === 0) {
        throw new AppError(`Student ${student_id} is not enrolled in this section`, 400);
      }

      // Insert or update attendance record
      const attendanceResult = await client.query(
        `INSERT INTO attendance_records (lecture_id, student_id, status, marked_by, remarks)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (lecture_id, student_id) 
         DO UPDATE SET status = $3, marked_by = $4, remarks = $5, marked_at = CURRENT_TIMESTAMP
         RETURNING *`,
        [lecture_id, student_id, status, marked_by, remarks]
      );

      markedRecords.push(attendanceResult.rows[0]);
    }

    return markedRecords;
  });

  res.status(201).json({
    success: true,
    message: `Attendance marked for ${result.length} students`,
    data: result
  });
});

/**
 * @route   GET /api/attendance/lecture/:lectureId
 * @desc    Get attendance records for a specific lecture
 * @access  Faculty
 */
exports.getLectureAttendance = asyncHandler(async (req, res, next) => {
  const { lectureId } = req.params;

  const result = await query(
    `SELECT ar.*, s.enrollment_number, s.first_name, s.last_name,
            f.first_name || ' ' || f.last_name as marked_by_name
     FROM attendance_records ar
     JOIN students s ON ar.student_id = s.student_id
     LEFT JOIN faculty f ON ar.marked_by = f.faculty_id
     WHERE ar.lecture_id = $1
     ORDER BY s.enrollment_number`,
    [lectureId]
  );

  res.status(200).json({
    success: true,
    data: result.rows
  });
});

/**
 * @route   GET /api/attendance/student/:studentId
 * @desc    Get attendance summary for a student
 * @access  Faculty/Student
 */
exports.getStudentAttendance = asyncHandler(async (req, res, next) => {
  const { studentId } = req.params;
  const { course_id, section_id, start_date, end_date } = req.query;

  let queryText = `
    SELECT c.course_name, c.course_code, cs.section_name,
           COUNT(ar.attendance_id) as total_lectures,
           SUM(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END) as present_count,
           SUM(CASE WHEN ar.status = 'absent' THEN 1 ELSE 0 END) as absent_count,
           ROUND(
             (SUM(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END)::NUMERIC / 
              NULLIF(COUNT(ar.attendance_id), 0) * 100), 2
           ) as attendance_percentage
    FROM attendance_records ar
    JOIN lecture_sessions ls ON ar.lecture_id = ls.lecture_id
    JOIN course_sections cs ON ls.section_id = cs.section_id
    JOIN courses c ON cs.course_id = c.course_id
    WHERE ar.student_id = $1
  `;
  const params = [studentId];
  let paramCount = 1;

  if (course_id) {
    paramCount++;
    queryText += ` AND c.course_id = $${paramCount}`;
    params.push(course_id);
  }

  if (section_id) {
    paramCount++;
    queryText += ` AND cs.section_id = $${paramCount}`;
    params.push(section_id);
  }

  if (start_date) {
    paramCount++;
    queryText += ` AND ls.lecture_date >= $${paramCount}`;
    params.push(start_date);
  }

  if (end_date) {
    paramCount++;
    queryText += ` AND ls.lecture_date <= $${paramCount}`;
    params.push(end_date);
  }

  queryText += ` GROUP BY c.course_id, c.course_name, c.course_code, cs.section_name
                 ORDER BY c.course_code`;

  const result = await query(queryText, params);

  res.status(200).json({
    success: true,
    data: result.rows
  });
});

/**
 * @route   GET /api/attendance/course/:sectionId/summary
 * @desc    Get attendance summary for all students in a course section
 * @access  Faculty
 */
exports.getSectionAttendanceSummary = asyncHandler(async (req, res, next) => {
  const { sectionId } = req.params;
  const { start_date, end_date } = req.query;

  let queryText = `
    SELECT s.student_id, s.enrollment_number, s.first_name, s.last_name,
           COUNT(ar.attendance_id) as total_lectures,
           SUM(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END) as present_count,
           SUM(CASE WHEN ar.status = 'absent' THEN 1 ELSE 0 END) as absent_count,
           ROUND(
             (SUM(CASE WHEN ar.status = 'present' THEN 1 ELSE 0 END)::NUMERIC / 
              NULLIF(COUNT(ar.attendance_id), 0) * 100), 2
           ) as attendance_percentage
    FROM students s
    JOIN enrollments e ON s.student_id = e.student_id
    LEFT JOIN attendance_records ar ON s.student_id = ar.student_id
    LEFT JOIN lecture_sessions ls ON ar.lecture_id = ls.lecture_id AND ls.section_id = e.section_id
    WHERE e.section_id = $1 AND e.status = 'active' AND s.is_active = true
  `;
  const params = [sectionId];
  let paramCount = 1;

  if (start_date) {
    paramCount++;
    queryText += ` AND ls.lecture_date >= $${paramCount}`;
    params.push(start_date);
  }

  if (end_date) {
    paramCount++;
    queryText += ` AND ls.lecture_date <= $${paramCount}`;
    params.push(end_date);
  }

  queryText += ` GROUP BY s.student_id, s.enrollment_number, s.first_name, s.last_name
                 ORDER BY s.enrollment_number`;

  const result = await query(queryText, params);

  res.status(200).json({
    success: true,
    data: result.rows
  });
});

/**
 * @route   POST /api/attendance/correct
 * @desc    Request attendance correction
 * @access  Faculty
 */
exports.correctAttendance = asyncHandler(async (req, res, next) => {
  const { attendance_id, new_status, reason, corrected_by } = req.body;

  // Get original attendance record
  const originalRecord = await query(
    'SELECT * FROM attendance_records WHERE attendance_id = $1',
    [attendance_id]
  );

  if (originalRecord.rows.length === 0) {
    return next(new AppError('Attendance record not found', 404));
  }

  const original_status = originalRecord.rows[0].status;

  // Check if correction window is valid (within 7 days by default)
  const correctionWindow = parseInt(process.env.CORRECTION_WINDOW_DAYS) || 7;
  const lectureDate = await query(
    `SELECT lecture_date FROM lecture_sessions 
     WHERE lecture_id = $1`,
    [originalRecord.rows[0].lecture_id]
  );

  const daysSinceLecture = Math.floor(
    (new Date() - new Date(lectureDate.rows[0].lecture_date)) / (1000 * 60 * 60 * 24)
  );

  if (daysSinceLecture > correctionWindow) {
    return next(new AppError(`Correction window expired (max ${correctionWindow} days)`, 400));
  }

  // Use transaction to update attendance and log correction
  const result = await transaction(async (client) => {
    // Update attendance record
    await client.query(
      'UPDATE attendance_records SET status = $1 WHERE attendance_id = $2',
      [new_status, attendance_id]
    );

    // Log correction
    const correctionResult = await client.query(
      `INSERT INTO attendance_corrections 
       (attendance_id, original_status, new_status, reason, corrected_by, approval_status)
       VALUES ($1, $2, $3, $4, $5, 'approved')
       RETURNING *`,
      [attendance_id, original_status, new_status, reason, corrected_by]
    );

    return correctionResult.rows[0];
  });

  res.status(200).json({
    success: true,
    message: 'Attendance corrected successfully',
    data: result
  });
});

/**
 * @route   GET /api/attendance/corrections
 * @desc    Get all attendance corrections with filters
 * @access  Faculty/Admin
 */
exports.getCorrections = asyncHandler(async (req, res, next) => {
  const { approval_status, student_id } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  let queryText = `
    SELECT ac.*, 
           ar.lecture_id, ar.student_id,
           s.enrollment_number, s.first_name, s.last_name,
           f1.first_name || ' ' || f1.last_name as corrected_by_name,
           f2.first_name || ' ' || f2.last_name as approved_by_name,
           ls.lecture_date, c.course_name
    FROM attendance_corrections ac
    JOIN attendance_records ar ON ac.attendance_id = ar.attendance_id
    JOIN students s ON ar.student_id = s.student_id
    JOIN lecture_sessions ls ON ar.lecture_id = ls.lecture_id
    JOIN course_sections cs ON ls.section_id = cs.section_id
    JOIN courses c ON cs.course_id = c.course_id
    LEFT JOIN faculty f1 ON ac.corrected_by = f1.faculty_id
    LEFT JOIN faculty f2 ON ac.approved_by = f2.faculty_id
    WHERE 1=1
  `;
  const params = [];
  let paramCount = 0;

  if (approval_status) {
    paramCount++;
    queryText += ` AND ac.approval_status = $${paramCount}`;
    params.push(approval_status);
  }

  if (student_id) {
    paramCount++;
    queryText += ` AND ar.student_id = $${paramCount}`;
    params.push(student_id);
  }

  queryText += ` ORDER BY ac.corrected_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
  params.push(limit, offset);

  const result = await query(queryText, params);

  res.status(200).json({
    success: true,
    data: {
      corrections: result.rows,
      pagination: {
        page,
        limit
      }
    }
  });
});
