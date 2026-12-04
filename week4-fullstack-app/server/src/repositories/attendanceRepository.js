const { getPool, getDbStatus } = require('../config/db');
const studentRepo = require('./studentRepository');
const { buildSeedAttendance } = require('../data/seedAttendance');

const ALLOWED_ATTENDANCE_STATUSES = ['Present', 'Late', 'Absent'];

let memoryAttendance = [];
let nextAttendanceId = 1;

function resetMemoryAttendance(seed = true) {
  nextAttendanceId = 1;
  memoryAttendance = [];
  if (!seed) return;

  const students = studentRepo.getMemoryStudentsRaw();
  const seeded = buildSeedAttendance(students);
  const now = new Date().toISOString();
  for (const item of seeded) {
    memoryAttendance.push({
      id: nextAttendanceId++,
      student_id: item.student_id,
      attendance_date: item.attendance_date,
      status: item.status,
      remarks: item.remarks || '',
      created_at: now,
      updated_at: now,
    });
  }
}

resetMemoryAttendance(true);

function isMysqlActive() {
  return getDbStatus().driver === 'mysql' && getPool() !== null;
}

function formatDateOnly(value) {
  if (!value) return null;
  if (value instanceof Date) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return String(value).slice(0, 10);
}

/**
 * Returns students paired with their attendance status for a given date.
 */
async function getRegisterByDate({ date, search = '', department = 'All' }) {
  const targetDate = formatDateOnly(date) || formatDateOnly(new Date());
  const cleanSearch = String(search || '').trim();

  if (isMysqlActive()) {
    const pool = getPool();
    const conditions = [];
    const params = [targetDate];

    if (cleanSearch) {
      const pattern = `%${cleanSearch}%`;
      conditions.push(
        '(s.roll_number LIKE ? OR s.first_name LIKE ? OR s.last_name LIKE ? OR CONCAT(s.first_name, " ", s.last_name) LIKE ? OR s.department LIKE ?)'
      );
      params.push(pattern, pattern, pattern, pattern, pattern);
    }
    if (department && department !== 'All') {
      conditions.push('s.department = ?');
      params.push(department);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT
        s.id AS student_id,
        s.roll_number,
        s.first_name,
        s.last_name,
        s.email,
        s.department,
        s.year_of_study,
        s.status AS academic_status,
        a.status AS attendance_status,
        a.remarks,
        a.updated_at AS marked_at
      FROM students s
      LEFT JOIN attendance a
        ON a.student_id = s.id AND a.attendance_date = ?
      ${whereClause}
      ORDER BY s.roll_number ASC`,
      params
    );

    const records = rows.map((r) => ({
      student_id: Number(r.student_id),
      roll_number: r.roll_number,
      first_name: r.first_name,
      last_name: r.last_name,
      email: r.email,
      department: r.department,
      year_of_study: Number(r.year_of_study),
      academic_status: r.academic_status,
      attendance_status: r.attendance_status || 'Unmarked',
      remarks: r.remarks || '',
      marked_at: r.marked_at ? new Date(r.marked_at).toISOString() : null,
    }));

    return buildRegisterResponse(targetDate, records);
  }

  let students = studentRepo.getMemoryStudentsRaw();
  if (cleanSearch) {
    const q = cleanSearch.toLowerCase();
    students = students.filter((s) => {
      const fullName = `${s.first_name} ${s.last_name}`.toLowerCase();
      return (
        s.roll_number.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        s.department.toLowerCase().includes(q)
      );
    });
  }
  if (department && department !== 'All') {
    students = students.filter((s) => s.department === department);
  }

  const byStudentId = new Map();
  for (const entry of memoryAttendance) {
    if (entry.attendance_date === targetDate) {
      byStudentId.set(entry.student_id, entry);
    }
  }

  const records = students
    .slice()
    .sort((a, b) => a.roll_number.localeCompare(b.roll_number))
    .map((s) => {
      const att = byStudentId.get(s.id);
      return {
        student_id: Number(s.id),
        roll_number: s.roll_number,
        first_name: s.first_name,
        last_name: s.last_name,
        email: s.email,
        department: s.department,
        year_of_study: Number(s.year_of_study),
        academic_status: s.status,
        attendance_status: att ? att.status : 'Unmarked',
        remarks: att ? att.remarks : '',
        marked_at: att ? att.updated_at : null,
      };
    });

  return buildRegisterResponse(targetDate, records);
}

function buildRegisterResponse(date, records) {
  const summary = {
    total: records.length,
    present: records.filter((r) => r.attendance_status === 'Present').length,
    late: records.filter((r) => r.attendance_status === 'Late').length,
    absent: records.filter((r) => r.attendance_status === 'Absent').length,
    unmarked: records.filter((r) => r.attendance_status === 'Unmarked').length,
  };
  const markedCount = summary.present + summary.late + summary.absent;
  summary.attendanceRate =
    markedCount > 0 ? Math.round(((summary.present + summary.late) / markedCount) * 100) : 0;

  return { date, summary, records };
}

/**
 * Bulk upserts attendance records for a specific date.
 */
async function saveBulkAttendance(date, records) {
  const targetDate = formatDateOnly(date);

  if (isMysqlActive()) {
    const pool = getPool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const rec of records) {
        await conn.query(
          `INSERT INTO attendance (student_id, attendance_date, status, remarks)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             status = VALUES(status),
             remarks = VALUES(remarks)`,
          [Number(rec.student_id), targetDate, rec.status, rec.remarks || null]
        );
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
    return getRegisterByDate({ date: targetDate });
  }

  const validIds = new Set(studentRepo.getMemoryStudentsRaw().map((s) => s.id));
  const now = new Date().toISOString();

  for (const rec of records) {
    const sid = Number(rec.student_id);
    if (!validIds.has(sid)) continue;

    const existingIdx = memoryAttendance.findIndex(
      (a) => a.student_id === sid && a.attendance_date === targetDate
    );
    if (existingIdx >= 0) {
      memoryAttendance[existingIdx] = {
        ...memoryAttendance[existingIdx],
        status: rec.status,
        remarks: rec.remarks || '',
        updated_at: now,
      };
    } else {
      memoryAttendance.push({
        id: nextAttendanceId++,
        student_id: sid,
        attendance_date: targetDate,
        status: rec.status,
        remarks: rec.remarks || '',
        created_at: now,
        updated_at: now,
      });
    }
  }

  return getRegisterByDate({ date: targetDate });
}

/**
 * Returns historical attendance logs and per-student attendance rate summaries.
 */
async function getAttendanceReports({
  startDate = '',
  endDate = '',
  department = 'All',
  status = 'All',
  studentId = '',
}) {
  if (isMysqlActive()) {
    const pool = getPool();
    const conditions = [];
    const params = [];

    if (startDate) {
      conditions.push('a.attendance_date >= ?');
      params.push(startDate);
    }
    if (endDate) {
      conditions.push('a.attendance_date <= ?');
      params.push(endDate);
    }
    if (department && department !== 'All') {
      conditions.push('s.department = ?');
      params.push(department);
    }
    if (status && status !== 'All') {
      conditions.push('a.status = ?');
      params.push(status);
    }
    if (studentId) {
      conditions.push('s.id = ?');
      params.push(Number(studentId));
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [logRows] = await pool.query(
      `SELECT
        a.id,
        a.student_id,
        a.attendance_date,
        a.status,
        a.remarks,
        a.updated_at,
        s.roll_number,
        s.first_name,
        s.last_name,
        s.department,
        s.year_of_study
      FROM attendance a
      INNER JOIN students s ON s.id = a.student_id
      ${whereClause}
      ORDER BY a.attendance_date DESC, s.roll_number ASC`,
      params
    );

    const logs = logRows.map((r) => ({
      id: Number(r.id),
      student_id: Number(r.student_id),
      attendance_date: formatDateOnly(r.attendance_date),
      status: r.status,
      remarks: r.remarks || '',
      roll_number: r.roll_number,
      first_name: r.first_name,
      last_name: r.last_name,
      department: r.department,
      year_of_study: Number(r.year_of_study),
    }));

    return buildReportsSummary(logs);
  }

  const studentsById = new Map(
    studentRepo.getMemoryStudentsRaw().map((s) => [Number(s.id), s])
  );

  let logs = memoryAttendance
    .map((a) => {
      const s = studentsById.get(Number(a.student_id));
      if (!s) return null;
      return {
        id: Number(a.id),
        student_id: Number(a.student_id),
        attendance_date: a.attendance_date,
        status: a.status,
        remarks: a.remarks || '',
        roll_number: s.roll_number,
        first_name: s.first_name,
        last_name: s.last_name,
        department: s.department,
        year_of_study: Number(s.year_of_study),
      };
    })
    .filter(Boolean);

  if (startDate) logs = logs.filter((l) => l.attendance_date >= startDate);
  if (endDate) logs = logs.filter((l) => l.attendance_date <= endDate);
  if (department && department !== 'All') logs = logs.filter((l) => l.department === department);
  if (status && status !== 'All') logs = logs.filter((l) => l.status === status);
  if (studentId) logs = logs.filter((l) => l.student_id === Number(studentId));

  logs.sort(
    (a, b) =>
      b.attendance_date.localeCompare(a.attendance_date) ||
      a.roll_number.localeCompare(b.roll_number)
  );

  return buildReportsSummary(logs);
}

function buildReportsSummary(logs) {
  const totalLogs = logs.length;
  const presentCount = logs.filter((l) => l.status === 'Present').length;
  const lateCount = logs.filter((l) => l.status === 'Late').length;
  const absentCount = logs.filter((l) => l.status === 'Absent').length;
  const overallRate =
    totalLogs > 0 ? Math.round(((presentCount + lateCount) / totalLogs) * 100) : 0;

  const perStudentMap = new Map();
  for (const log of logs) {
    const existing = perStudentMap.get(log.student_id) || {
      student_id: log.student_id,
      roll_number: log.roll_number,
      name: `${log.first_name} ${log.last_name}`,
      department: log.department,
      present: 0,
      late: 0,
      absent: 0,
      total: 0,
    };
    existing.total += 1;
    if (log.status === 'Present') existing.present += 1;
    else if (log.status === 'Late') existing.late += 1;
    else if (log.status === 'Absent') existing.absent += 1;
    perStudentMap.set(log.student_id, existing);
  }

  const studentSummaries = Array.from(perStudentMap.values())
    .map((item) => ({
      ...item,
      rate: item.total > 0 ? Math.round(((item.present + item.late) / item.total) * 100) : 0,
    }))
    .sort((a, b) => a.roll_number.localeCompare(b.roll_number));

  return {
    summary: {
      totalLogs,
      presentCount,
      lateCount,
      absentCount,
      overallRate,
    },
    studentSummaries,
    logs,
  };
}

module.exports = {
  ALLOWED_ATTENDANCE_STATUSES,
  getRegisterByDate,
  saveBulkAttendance,
  getAttendanceReports,
  resetMemoryAttendance,
};
