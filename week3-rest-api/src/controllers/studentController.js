import { pool } from '../config/db.js';
import { validateStudentPayload } from '../utils/validation.js';

function parsePositiveId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function handleDuplicateError(err, res) {
  if (err && err.code === 'ER_DUP_ENTRY') {
    const message = err.message.includes('uq_students_roll_number')
      ? 'A student with this roll_number is already registered.'
      : err.message.includes('uq_students_email')
      ? 'A student with this email is already registered.'
      : 'Duplicate student record.';
    return res.status(409).json({ success: false, message });
  }
  return null;
}

/**
 * POST /api/students — Register a new student
 */
export async function registerStudent(req, res, next) {
  try {
    const { isValid, errors, data } = validateStudentPayload(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO students (name, roll_number, email, phone, course, year, gender)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.name, data.roll_number, data.email, data.phone, data.course, data.year, data.gender]
    );

    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      data: rows[0],
    });
  } catch (err) {
    if (handleDuplicateError(err, res)) return;
    return next(err);
  }
}

/**
 * GET /api/students — Retrieve all students (supports ?search= and ?course=)
 */
export async function getAllStudents(req, res, next) {
  try {
    const search = String(req.query.search ?? '').trim();
    const course = String(req.query.course ?? '').trim();

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(name LIKE ? OR roll_number LIKE ? OR email LIKE ? OR phone LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    if (course && course.toLowerCase() !== 'all') {
      conditions.push('course = ?');
      params.push(course);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.execute(
      `SELECT * FROM students ${whereClause} ORDER BY id DESC`,
      params
    );

    return res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/students/:id — Retrieve a single student by ID
 */
export async function getStudentById(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid student ID.' });
    }

    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    return res.status(200).json({ success: true, data: rows[0] });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/students/:id — Update an existing student
 */
export async function updateStudent(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid student ID.' });
    }

    const { isValid, errors, data } = validateStudentPayload(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    const [result] = await pool.execute(
      `UPDATE students
       SET name = ?, roll_number = ?, email = ?, phone = ?, course = ?, year = ?, gender = ?
       WHERE id = ?`,
      [data.name, data.roll_number, data.email, data.phone, data.course, data.year, data.gender, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [id]);
    return res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: rows[0],
    });
  } catch (err) {
    if (handleDuplicateError(err, res)) return;
    return next(err);
  }
}

/**
 * DELETE /api/students/:id — Delete a student by ID
 */
export async function deleteStudent(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: 'Invalid student ID.' });
    }

    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    await pool.execute('DELETE FROM students WHERE id = ?', [id]);
    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
      data: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}
