const attendanceRepo = require('../repositories/attendanceRepository');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function getAttendanceRegister(req, res, next) {
  try {
    const { date, search, department } = req.query;
    if (date && !DATE_REGEX.test(String(date))) {
      return res.status(400).json({ message: 'Date must be in YYYY-MM-DD format.' });
    }
    const result = await attendanceRepo.getRegisterByDate({ date, search, department });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

async function saveBulkAttendance(req, res, next) {
  try {
    const { date, records } = req.body || {};
    if (!date || !DATE_REGEX.test(String(date))) {
      return res.status(400).json({ message: 'Valid date (YYYY-MM-DD) is required.' });
    }
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: 'Attendance records array is required.' });
    }

    const validStatuses = new Set(attendanceRepo.ALLOWED_ATTENDANCE_STATUSES);
    const cleaned = [];
    for (const rec of records) {
      const sid = Number(rec.student_id);
      if (!Number.isInteger(sid) || sid <= 0) {
        return res.status(400).json({ message: 'Each attendance record must include a valid student_id.' });
      }
      if (!validStatuses.has(rec.status)) {
        return res.status(400).json({
          message: `Invalid attendance status "${rec.status}". Must be Present, Late, or Absent.`,
        });
      }
      cleaned.push({
        student_id: sid,
        status: rec.status,
        remarks: typeof rec.remarks === 'string' ? rec.remarks.trim().slice(0, 255) : '',
      });
    }

    const updated = await attendanceRepo.saveBulkAttendance(date, cleaned);
    return res.json({
      message: `Saved attendance for ${cleaned.length} student(s) on ${date}.`,
      ...updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function getAttendanceReports(req, res, next) {
  try {
    const result = await attendanceRepo.getAttendanceReports(req.query);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

async function exportAttendanceCsv(req, res, next) {
  try {
    const { logs } = await attendanceRepo.getAttendanceReports(req.query);
    const headers = [
      'Date',
      'Roll Number',
      'Student Name',
      'Department',
      'Year',
      'Attendance Status',
      'Remarks',
    ];
    const lines = [
      headers.join(','),
      ...logs.map((l) =>
        [
          l.attendance_date,
          l.roll_number,
          `${l.first_name} ${l.last_name}`,
          l.department,
          l.year_of_study,
          l.status,
          l.remarks,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="attendance-report.csv"');
    return res.send(lines.join('\r\n'));
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAttendanceRegister,
  saveBulkAttendance,
  getAttendanceReports,
  exportAttendanceCsv,
};
