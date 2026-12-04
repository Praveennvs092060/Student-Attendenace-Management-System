const { getPool, getDbStatus } = require('../config/db');
const { SEED_STUDENTS } = require('../data/seedStudents');

const SORTABLE_COLUMNS = {
  id: 'id',
  roll_number: 'roll_number',
  first_name: 'first_name',
  last_name: 'last_name',
  department: 'department',
  year_of_study: 'year_of_study',
  gpa: 'gpa',
  status: 'status',
  enrollment_date: 'enrollment_date',
  created_at: 'created_at',
};

class ConflictError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ConflictError';
    this.statusCode = 409;
    this.field = field;
  }
}

function formatDateOnly(value) {
  if (!value) return null;
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(value).slice(0, 10);
}

function normalizeRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    roll_number: row.roll_number,
    first_name: row.first_name,
    last_name: row.last_name,
    email: row.email,
    phone: row.phone || '',
    department: row.department,
    year_of_study: Number(row.year_of_study),
    gpa: Number(row.gpa),
    status: row.status,
    enrollment_date: formatDateOnly(row.enrollment_date),
    address: row.address || '',
    created_at: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
    updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
  };
}

// --- In-memory fallback store (for instant demo / tests when MySQL is absent) ---
let memoryStore = [];
let nextMemoryId = 1;

function resetMemoryStore(seed = true) {
  nextMemoryId = 1;
  const now = new Date().toISOString();
  memoryStore = seed
    ? SEED_STUDENTS.map((s) => ({
        ...s,
        id: nextMemoryId++,
        created_at: now,
        updated_at: now,
      }))
    : [];
}

resetMemoryStore(true);

function isMysqlActive() {
  return getDbStatus().driver === 'mysql' && getPool() !== null;
}

function normalizeQueryOptions(options = {}) {
  const search = typeof options.search === 'string' ? options.search.trim() : '';
  const department = typeof options.department === 'string' ? options.department.trim() : '';
  const status = typeof options.status === 'string' ? options.status.trim() : '';
  const year = options.year ? Number(options.year) : null;
  const sortBy = SORTABLE_COLUMNS[options.sortBy] || 'created_at';
  const sortOrder = String(options.sortOrder || 'desc').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  const page = Math.max(1, Number.parseInt(options.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(options.limit, 10) || 10));
  return { search, department, status, year, sortBy, sortOrder, page, limit };
}

async function listStudents(rawOptions = {}) {
  const { search, department, status, year, sortBy, sortOrder, page, limit } =
    normalizeQueryOptions(rawOptions);
  const offset = (page - 1) * limit;

  if (isMysqlActive()) {
    const pool = getPool();
    const conditions = [];
    const params = [];

    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        '(roll_number LIKE ? OR first_name LIKE ? OR last_name LIKE ? OR CONCAT(first_name, " ", last_name) LIKE ? OR email LIKE ? OR department LIKE ?)'
      );
      params.push(pattern, pattern, pattern, pattern, pattern, pattern);
    }
    if (department && department !== 'All') {
      conditions.push('department = ?');
      params.push(department);
    }
    if (status && status !== 'All') {
      conditions.push('status = ?');
      params.push(status);
    }
    if (year && Number.isInteger(year)) {
      conditions.push('year_of_study = ?');
      params.push(year);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM students ${whereClause}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT * FROM students ${whereClause} ORDER BY ${sortBy} ${sortOrder}, id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return {
      students: rows.map(normalizeRow),
      pagination: {
        total: Number(total),
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(Number(total) / limit)),
      },
    };
  }

  // Memory driver
  let filtered = memoryStore.slice();
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((s) => {
      const fullName = `${s.first_name} ${s.last_name}`.toLowerCase();
      return (
        s.roll_number.toLowerCase().includes(q) ||
        s.first_name.toLowerCase().includes(q) ||
        s.last_name.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)
      );
    });
  }
  if (department && department !== 'All') {
    filtered = filtered.filter((s) => s.department === department);
  }
  if (status && status !== 'All') {
    filtered = filtered.filter((s) => s.status === status);
  }
  if (year && Number.isInteger(year)) {
    filtered = filtered.filter((s) => Number(s.year_of_study) === year);
  }

  filtered.sort((a, b) => {
    const dir = sortOrder === 'ASC' ? 1 : -1;
    const valA = a[sortBy];
    const valB = b[sortBy];
    if (typeof valA === 'number' && typeof valB === 'number') {
      return valA === valB ? b.id - a.id : (valA - valB) * dir;
    }
    const cmp = String(valA ?? '').localeCompare(String(valB ?? ''));
    return cmp === 0 ? b.id - a.id : cmp * dir;
  });

  const total = filtered.length;
  const paged = filtered.slice(offset, offset + limit).map(normalizeRow);
  return {
    students: paged,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getStudentById(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return null;

  if (isMysqlActive()) {
    const [rows] = await getPool().query('SELECT * FROM students WHERE id = ?', [numId]);
    return rows.length > 0 ? normalizeRow(rows[0]) : null;
  }

  const found = memoryStore.find((s) => s.id === numId);
  return found ? normalizeRow(found) : null;
}

async function createStudent(data) {
  if (isMysqlActive()) {
    const pool = getPool();
    try {
      const [result] = await pool.query(
        `INSERT INTO students (
          roll_number, first_name, last_name, email, phone,
          department, year_of_study, gpa, status, enrollment_date, address
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.roll_number,
          data.first_name,
          data.last_name,
          data.email,
          data.phone,
          data.department,
          data.year_of_study,
          data.gpa,
          data.status,
          data.enrollment_date,
          data.address,
        ]
      );
      return await getStudentById(result.insertId);
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        const isEmail = err.message.toLowerCase().includes('email');
        throw new ConflictError(
          isEmail
            ? 'A student with this email address already exists.'
            : 'A student with this roll number already exists.',
          isEmail ? 'email' : 'roll_number'
        );
      }
      throw err;
    }
  }

  if (memoryStore.some((s) => s.roll_number.toLowerCase() === data.roll_number.toLowerCase())) {
    throw new ConflictError('A student with this roll number already exists.', 'roll_number');
  }
  if (memoryStore.some((s) => s.email.toLowerCase() === data.email.toLowerCase())) {
    throw new ConflictError('A student with this email address already exists.', 'email');
  }

  const now = new Date().toISOString();
  const created = {
    ...data,
    id: nextMemoryId++,
    created_at: now,
    updated_at: now,
  };
  memoryStore.unshift(created);
  return normalizeRow(created);
}

async function updateStudent(id, data) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return null;

  const existing = await getStudentById(numId);
  if (!existing) return null;

  const merged = {
    roll_number: data.roll_number ?? existing.roll_number,
    first_name: data.first_name ?? existing.first_name,
    last_name: data.last_name ?? existing.last_name,
    email: data.email ?? existing.email,
    phone: data.phone !== undefined ? data.phone : existing.phone || null,
    department: data.department ?? existing.department,
    year_of_study: data.year_of_study ?? existing.year_of_study,
    gpa: data.gpa ?? existing.gpa,
    status: data.status ?? existing.status,
    enrollment_date: data.enrollment_date ?? existing.enrollment_date,
    address: data.address !== undefined ? data.address : existing.address || null,
  };

  if (isMysqlActive()) {
    try {
      await getPool().query(
        `UPDATE students
         SET roll_number = ?, first_name = ?, last_name = ?, email = ?, phone = ?,
             department = ?, year_of_study = ?, gpa = ?, status = ?, enrollment_date = ?, address = ?
         WHERE id = ?`,
        [
          merged.roll_number,
          merged.first_name,
          merged.last_name,
          merged.email,
          merged.phone,
          merged.department,
          merged.year_of_study,
          merged.gpa,
          merged.status,
          merged.enrollment_date,
          merged.address,
          numId,
        ]
      );
      return await getStudentById(numId);
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        const isEmail = err.message.toLowerCase().includes('email');
        throw new ConflictError(
          isEmail
            ? 'Another student already uses this email address.'
            : 'Another student already uses this roll number.',
          isEmail ? 'email' : 'roll_number'
        );
      }
      throw err;
    }
  }

  if (
    memoryStore.some(
      (s) => s.id !== numId && s.roll_number.toLowerCase() === merged.roll_number.toLowerCase()
    )
  ) {
    throw new ConflictError('Another student already uses this roll number.', 'roll_number');
  }
  if (
    memoryStore.some((s) => s.id !== numId && s.email.toLowerCase() === merged.email.toLowerCase())
  ) {
    throw new ConflictError('Another student already uses this email address.', 'email');
  }

  const index = memoryStore.findIndex((s) => s.id === numId);
  memoryStore[index] = {
    ...memoryStore[index],
    ...merged,
    updated_at: new Date().toISOString(),
  };
  return normalizeRow(memoryStore[index]);
}

async function deleteStudent(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return false;

  if (isMysqlActive()) {
    const [result] = await getPool().query('DELETE FROM students WHERE id = ?', [numId]);
    return result.affectedRows > 0;
  }

  const index = memoryStore.findIndex((s) => s.id === numId);
  if (index === -1) return false;
  memoryStore.splice(index, 1);
  return true;
}

async function getStats() {
  if (isMysqlActive()) {
    const pool = getPool();
    const [[summary]] = await pool.query(`
      SELECT
        COUNT(*) AS totalStudents,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS activeStudents,
        SUM(CASE WHEN status = 'Graduated' THEN 1 ELSE 0 END) AS graduatedStudents,
        ROUND(AVG(gpa), 2) AS averageGpa,
        COUNT(DISTINCT department) AS departmentCount
      FROM students
    `);
    const [deptRows] = await pool.query(`
      SELECT department, COUNT(*) AS count, ROUND(AVG(gpa), 2) AS avgGpa
      FROM students
      GROUP BY department
      ORDER BY count DESC, department ASC
    `);
    const [statusRows] = await pool.query(`
      SELECT status, COUNT(*) AS count
      FROM students
      GROUP BY status
    `);

    return {
      totalStudents: Number(summary.totalStudents || 0),
      activeStudents: Number(summary.activeStudents || 0),
      graduatedStudents: Number(summary.graduatedStudents || 0),
      averageGpa: Number(summary.averageGpa || 0),
      departmentCount: Number(summary.departmentCount || 0),
      byDepartment: deptRows.map((d) => ({
        department: d.department,
        count: Number(d.count),
        avgGpa: Number(d.avgGpa || 0),
      })),
      byStatus: statusRows.map((s) => ({
        status: s.status,
        count: Number(s.count),
      })),
    };
  }

  const totalStudents = memoryStore.length;
  const activeStudents = memoryStore.filter((s) => s.status === 'Active').length;
  const graduatedStudents = memoryStore.filter((s) => s.status === 'Graduated').length;
  const averageGpa =
    totalStudents > 0
      ? Math.round((memoryStore.reduce((acc, s) => acc + Number(s.gpa), 0) / totalStudents) * 100) /
        100
      : 0;

  const deptMap = new Map();
  const statusMap = new Map();
  for (const s of memoryStore) {
    const d = deptMap.get(s.department) || { department: s.department, count: 0, totalGpa: 0 };
    d.count += 1;
    d.totalGpa += Number(s.gpa);
    deptMap.set(s.department, d);

    statusMap.set(s.status, (statusMap.get(s.status) || 0) + 1);
  }

  const byDepartment = Array.from(deptMap.values())
    .map((d) => ({
      department: d.department,
      count: d.count,
      avgGpa: Math.round((d.totalGpa / d.count) * 100) / 100,
    }))
    .sort((a, b) => b.count - a.count || a.department.localeCompare(b.department));

  const byStatus = Array.from(statusMap.entries()).map(([status, count]) => ({ status, count }));

  return {
    totalStudents,
    activeStudents,
    graduatedStudents,
    averageGpa,
    departmentCount: byDepartment.length,
    byDepartment,
    byStatus,
  };
}

module.exports = {
  ConflictError,
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getStats,
  resetMemoryStore,
  getMemoryStudentsRaw: () => memoryStore,
};
