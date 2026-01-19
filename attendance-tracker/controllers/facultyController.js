const { query } = require('../config/database');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

/**
 * @route   POST /api/faculty
 * @desc    Create a new faculty member
 * @access  Admin
 */
exports.createFaculty = asyncHandler(async (req, res, next) => {
  const { employee_id, first_name, last_name, email, phone, department, designation } = req.body;

  const result = await query(
    `INSERT INTO faculty (employee_id, first_name, last_name, email, phone, department, designation)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [employee_id, first_name, last_name, email, phone, department, designation]
  );

  res.status(201).json({
    success: true,
    message: 'Faculty created successfully',
    data: result.rows[0]
  });
});

/**
 * @route   GET /api/faculty
 * @desc    Get all faculty members
 * @access  Admin
 */
exports.getAllFaculty = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const { department } = req.query;

  let queryText = 'SELECT * FROM faculty WHERE is_active = true';
  const params = [];

  if (department) {
    queryText += ' AND department = $1';
    params.push(department);
  }

  queryText += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
  params.push(limit, offset);

  const [faculty, countResult] = await Promise.all([
    query(queryText, params),
    query('SELECT COUNT(*) FROM faculty WHERE is_active = true')
  ]);

  res.status(200).json({
    success: true,
    data: {
      faculty: faculty.rows,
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
 * @route   GET /api/faculty/:id
 * @desc    Get single faculty member by ID
 * @access  Admin/Faculty
 */
exports.getFacultyById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const result = await query(
    'SELECT * FROM faculty WHERE faculty_id = $1 AND is_active = true',
    [id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Faculty not found', 404));
  }

  res.status(200).json({
    success: true,
    data: result.rows[0]
  });
});

/**
 * @route   PUT /api/faculty/:id
 * @desc    Update faculty information
 * @access  Admin
 */
exports.updateFaculty = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { first_name, last_name, email, phone, department, designation } = req.body;

  const result = await query(
    `UPDATE faculty 
     SET first_name = COALESCE($1, first_name),
         last_name = COALESCE($2, last_name),
         email = COALESCE($3, email),
         phone = COALESCE($4, phone),
         department = COALESCE($5, department),
         designation = COALESCE($6, designation),
         updated_at = CURRENT_TIMESTAMP
     WHERE faculty_id = $7 AND is_active = true
     RETURNING *`,
    [first_name, last_name, email, phone, department, designation, id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Faculty not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Faculty updated successfully',
    data: result.rows[0]
  });
});

/**
 * @route   DELETE /api/faculty/:id
 * @desc    Soft delete faculty
 * @access  Admin
 */
exports.deleteFaculty = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const result = await query(
    'UPDATE faculty SET is_active = false WHERE faculty_id = $1 RETURNING faculty_id',
    [id]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Faculty not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Faculty deactivated successfully'
  });
});
