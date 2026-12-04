const studentRepo = require('../repositories/studentRepository');
const { validateStudentPayload } = require('../validators/studentValidator');
const { getDbStatus } = require('../config/db');

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function healthCheck(req, res) {
  const db = getDbStatus();
  res.json({
    status: 'ok',
    service: 'ScholarSync Student Management API',
    timestamp: new Date().toISOString(),
    database: db,
  });
}

async function getAllStudents(req, res, next) {
  try {
    const result = await studentRepo.listStudents(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getStudentStats(req, res, next) {
  try {
    const stats = await studentRepo.getStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

async function exportStudentsCsv(req, res, next) {
  try {
    const { students } = await studentRepo.listStudents({
      ...req.query,
      page: 1,
      limit: 1000,
    });

    const headers = [
      'ID',
      'Roll Number',
      'First Name',
      'Last Name',
      'Email',
      'Phone',
      'Department',
      'Year',
      'CGPA',
      'Status',
      'Enrollment Date',
      'Address',
    ];

    const lines = [
      headers.join(','),
      ...students.map((s) =>
        [
          s.id,
          s.roll_number,
          s.first_name,
          s.last_name,
          s.email,
          s.phone,
          s.department,
          s.year_of_study,
          s.gpa.toFixed(2),
          s.status,
          s.enrollment_date,
          s.address,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="students-export.csv"');
    res.send(lines.join('\r\n'));
  } catch (err) {
    next(err);
  }
}

async function getStudentById(req, res, next) {
  try {
    const student = await studentRepo.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student record not found.' });
    }
    return res.json(student);
  } catch (err) {
    return next(err);
  }
}

async function createStudent(req, res, next) {
  try {
    const { valid, errors, data } = validateStudentPayload(req.body, { isUpdate: false });
    if (!valid) {
      return res.status(400).json({ message: 'Validation failed.', errors });
    }
    const created = await studentRepo.createStudent(data);
    return res.status(201).json(created);
  } catch (err) {
    if (err instanceof studentRepo.ConflictError) {
      return res.status(409).json({
        message: err.message,
        errors: { [err.field]: err.message },
      });
    }
    return next(err);
  }
}

async function updateStudent(req, res, next) {
  try {
    const { valid, errors, data } = validateStudentPayload(req.body, { isUpdate: true });
    if (!valid) {
      return res.status(400).json({ message: 'Validation failed.', errors });
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ message: 'No updatable fields provided.' });
    }
    const updated = await studentRepo.updateStudent(req.params.id, data);
    if (!updated) {
      return res.status(404).json({ message: 'Student record not found.' });
    }
    return res.json(updated);
  } catch (err) {
    if (err instanceof studentRepo.ConflictError) {
      return res.status(409).json({
        message: err.message,
        errors: { [err.field]: err.message },
      });
    }
    return next(err);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const deleted = await studentRepo.deleteStudent(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Student record not found.' });
    }
    return res.json({ message: 'Student record deleted successfully.', id: Number(req.params.id) });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  healthCheck,
  getAllStudents,
  getStudentStats,
  exportStudentsCsv,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
