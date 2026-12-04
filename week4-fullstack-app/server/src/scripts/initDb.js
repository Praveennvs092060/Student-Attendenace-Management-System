const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const { initDatabase, getPool, closeDatabase } = require('../config/db');
const { SEED_STUDENTS } = require('../data/seedStudents');
const { buildSeedAttendance } = require('../data/seedAttendance');

async function main() {
  process.env.DB_MODE = 'mysql';
  await initDatabase();
  const pool = getPool();

  for (const s of SEED_STUDENTS) {
    await pool.query(
      `INSERT INTO students (
        roll_number, first_name, last_name, email, phone,
        department, year_of_study, gpa, status, enrollment_date, address
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        first_name = VALUES(first_name),
        last_name = VALUES(last_name),
        department = VALUES(department),
        gpa = VALUES(gpa),
        status = VALUES(status)`,
      [
        s.roll_number,
        s.first_name,
        s.last_name,
        s.email,
        s.phone,
        s.department,
        s.year_of_study,
        s.gpa,
        s.status,
        s.enrollment_date,
        s.address,
      ]
    );
  }

  const [studentRows] = await pool.query('SELECT id, roll_number, status FROM students');
  const seedEntries = buildSeedAttendance(studentRows);
  for (const entry of seedEntries) {
    await pool.query(
      `INSERT IGNORE INTO attendance (student_id, attendance_date, status, remarks)
       VALUES (?, ?, ?, ?)`,
      [entry.student_id, entry.attendance_date, entry.status, entry.remarks || null]
    );
  }

  console.log(
    `MySQL database initialized and seeded with ${SEED_STUDENTS.length} students and ${seedEntries.length} attendance records.`
  );
  await closeDatabase();
}

main().catch((err) => {
  console.error('Failed to initialize MySQL database:', err.message);
  process.exit(1);
});
