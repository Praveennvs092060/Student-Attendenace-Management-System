const mysql = require('mysql2/promise');

const CREATE_STUDENTS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS students (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    roll_number VARCHAR(32) NOT NULL,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    email VARCHAR(160) NOT NULL,
    phone VARCHAR(24) DEFAULT NULL,
    department VARCHAR(100) NOT NULL,
    year_of_study TINYINT UNSIGNED NOT NULL DEFAULT 1,
    gpa DECIMAL(4, 2) NOT NULL DEFAULT 0.00,
    status ENUM('Active', 'On Leave', 'Graduated', 'Probation') NOT NULL DEFAULT 'Active',
    enrollment_date DATE NOT NULL,
    address VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_students_roll_number (roll_number),
    UNIQUE KEY uq_students_email (email),
    INDEX idx_students_name (first_name, last_name),
    INDEX idx_students_department (department),
    INDEX idx_students_status (status),
    INDEX idx_students_year (year_of_study)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CREATE_ATTENDANCE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS attendance (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    student_id INT UNSIGNED NOT NULL,
    attendance_date DATE NOT NULL,
    status ENUM('Present', 'Late', 'Absent') NOT NULL DEFAULT 'Present',
    remarks VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_attendance_student_date (student_id, attendance_date),
    INDEX idx_attendance_date (attendance_date),
    INDEX idx_attendance_status (status),
    CONSTRAINT fk_attendance_student
      FOREIGN KEY (student_id) REFERENCES students(id)
      ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

let pool = null;
let activeDriver = 'memory';
let lastConnectionError = null;

function getMysqlConfig(includeDatabase = true) {
  const config = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 2500,
    dateStrings: ['DATE'],
  };
  if (includeDatabase) {
    config.database = process.env.DB_NAME || 'scholarsync_sms_db';
  }
  return config;
}

/**
 * Ensures the target database and `students` table exist when connecting to MySQL.
 */
async function ensureMysqlSchema() {
  const dbName = process.env.DB_NAME || 'scholarsync_sms_db';
  const bootstrapConn = await mysql.createConnection(getMysqlConfig(false));
  try {
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await bootstrapConn.end();
  }

  pool = mysql.createPool(getMysqlConfig(true));
  await pool.query(CREATE_STUDENTS_TABLE_SQL);
  await pool.query(CREATE_ATTENDANCE_TABLE_SQL);
}

/**
 * Initializes the database connection according to DB_MODE (`auto` | `mysql` | `memory`).
 */
async function initDatabase() {
  const mode = (process.env.DB_MODE || 'auto').toLowerCase();

  if (mode === 'memory') {
    activeDriver = 'memory';
    lastConnectionError = null;
    return { driver: activeDriver, error: null };
  }

  try {
    await ensureMysqlSchema();
    activeDriver = 'mysql';
    lastConnectionError = null;
    return { driver: activeDriver, error: null };
  } catch (err) {
    lastConnectionError = err.message;
    if (mode === 'mysql') {
      throw err;
    }
    if (pool) {
      await pool.end().catch(() => {});
      pool = null;
    }
    activeDriver = 'memory';
    return { driver: activeDriver, error: lastConnectionError };
  }
}

function getPool() {
  return pool;
}

function getDbStatus() {
  return {
    driver: activeDriver,
    configuredMode: (process.env.DB_MODE || 'auto').toLowerCase(),
    database: process.env.DB_NAME || 'scholarsync_sms_db',
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    fallbackReason: activeDriver === 'memory' ? lastConnectionError : null,
  };
}

async function closeDatabase() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = {
  CREATE_STUDENTS_TABLE_SQL,
  initDatabase,
  getPool,
  getDbStatus,
  closeDatabase,
};
