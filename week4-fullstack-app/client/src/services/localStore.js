const STORAGE_KEY_STUDENTS = 'scholarsync_v4_students';
const STORAGE_KEY_ATTENDANCE = 'scholarsync_v4_attendance';

const SEED_STUDENTS = [
  { id: 1, roll_number: 'CS2024001', first_name: 'Aarav', last_name: 'Sharma', email: 'aarav.sharma@scholarsync.edu', phone: '+91 98765 43210', department: 'Computer Science', year_of_study: 3, gpa: 9.15, status: 'Active', enrollment_date: '2024-08-01', address: 'Bengaluru, Karnataka' },
  { id: 2, roll_number: 'CS2024002', first_name: 'Priya', last_name: 'Nair', email: 'priya.nair@scholarsync.edu', phone: '+91 98231 55412', department: 'Computer Science', year_of_study: 2, gpa: 8.84, status: 'Active', enrollment_date: '2025-08-01', address: 'Kochi, Kerala' },
  { id: 3, roll_number: 'DS2023003', first_name: 'Rohan', last_name: 'Verma', email: 'rohan.verma@scholarsync.edu', phone: '+91 97654 11223', department: 'Data Science', year_of_study: 4, gpa: 9.42, status: 'Active', enrollment_date: '2023-08-01', address: 'Pune, Maharashtra' },
  { id: 4, roll_number: 'EC2024004', first_name: 'Ananya', last_name: 'Iyer', email: 'ananya.iyer@scholarsync.edu', phone: '+91 98450 99887', department: 'Electronics', year_of_study: 3, gpa: 8.45, status: 'Active', enrollment_date: '2024-08-01', address: 'Chennai, Tamil Nadu' },
  { id: 5, roll_number: 'ME2023005', first_name: 'Vikram', last_name: 'Reddy', email: 'vikram.reddy@scholarsync.edu', phone: '+91 99123 44556', department: 'Mechanical', year_of_study: 4, gpa: 7.60, status: 'On Leave', enrollment_date: '2023-08-01', address: 'Hyderabad, Telangana' },
  { id: 6, roll_number: 'CS2022006', first_name: 'Sneha', last_name: 'Patel', email: 'sneha.patel@scholarsync.edu', phone: '+91 98980 77665', department: 'Computer Science', year_of_study: 4, gpa: 9.65, status: 'Graduated', enrollment_date: '2022-08-01', address: 'Ahmedabad, Gujarat' },
  { id: 7, roll_number: 'DS2025007', first_name: 'Kabir', last_name: 'Mehta', email: 'kabir.mehta@scholarsync.edu', phone: '+91 98111 22334', department: 'Data Science', year_of_study: 1, gpa: 8.20, status: 'Active', enrollment_date: '2026-08-01', address: 'New Delhi, Delhi' },
  { id: 8, roll_number: 'CE2024008', first_name: 'Meera', last_name: 'Krishnan', email: 'meera.krishnan@scholarsync.edu', phone: '+91 94470 33445', department: 'Civil', year_of_study: 2, gpa: 7.95, status: 'Active', enrollment_date: '2025-08-01', address: 'Coimbatore, Tamil Nadu' },
  { id: 9, roll_number: 'BA2024009', first_name: 'Aditya', last_name: 'Joshi', email: 'aditya.joshi@scholarsync.edu', phone: '+91 97300 66778', department: 'Business Analytics', year_of_study: 3, gpa: 6.40, status: 'Probation', enrollment_date: '2024-08-01', address: 'Jaipur, Rajasthan' },
  { id: 10, roll_number: 'EC2025010', first_name: 'Divya', last_name: 'Menon', email: 'divya.menon@scholarsync.edu', phone: '+91 98470 12345', department: 'Electronics', year_of_study: 1, gpa: 8.75, status: 'Active', enrollment_date: '2026-08-01', address: 'Thiruvananthapuram, Kerala' },
  { id: 11, roll_number: 'ME2025011', first_name: 'Siddharth', last_name: 'Kapoor', email: 'siddharth.kapoor@scholarsync.edu', phone: '+91 99001 78901', department: 'Mechanical', year_of_study: 2, gpa: 8.10, status: 'Active', enrollment_date: '2025-08-01', address: 'Chandigarh, Punjab' },
  { id: 12, roll_number: 'BA2022012', first_name: 'Nandini', last_name: 'Rao', email: 'nandini.rao@scholarsync.edu', phone: '+91 98860 54321', department: 'Business Analytics', year_of_study: 4, gpa: 9.05, status: 'Graduated', enrollment_date: '2022-08-01', address: 'Mysuru, Karnataka' },
];

function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildInitialAttendance(students) {
  const statuses = ['Present', 'Present', 'Present', 'Late', 'Absent'];
  const entries = [];
  let id = 1;
  [2, 1, 0].forEach((daysAgo, dIdx) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - daysAgo);
    const dateStr = formatDate(dt);
    students.forEach((s, idx) => {
      if (s.status === 'Graduated') return;
      const status = s.status === 'On Leave' ? 'Absent' : statuses[(idx + dIdx) % statuses.length];
      entries.push({
        id: id++,
        student_id: s.id,
        attendance_date: dateStr,
        status,
        remarks: status === 'Late' ? 'Arrived 10 mins after start' : status === 'Absent' ? 'Notified absence' : '',
      });
    });
  });
  return entries;
}

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STUDENTS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const now = new Date().toISOString();
  const seeded = SEED_STUDENTS.map((s) => ({ ...s, created_at: now, updated_at: now }));
  localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(seeded));
  return seeded;
}

function saveStudents(list) {
  localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(list));
}

function loadAttendance() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ATTENDANCE);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const seeded = buildInitialAttendance(loadStudents());
  localStorage.setItem(STORAGE_KEY_ATTENDANCE, JSON.stringify(seeded));
  return seeded;
}

function saveAttendance(list) {
  localStorage.setItem(STORAGE_KEY_ATTENDANCE, JSON.stringify(list));
}

export const localStore = {
  getHealth() {
    return {
      status: 'ok',
      database: {
        driver: 'localStorage',
        fallbackReason: 'Static browser preview (GitHub Pages / offline API)',
      },
    };
  },

  fetchStudents(params = {}) {
    let list = loadStudents();
    const search = (params.search || '').trim().toLowerCase();
    if (search) {
      list = list.filter((s) => {
        const full = `${s.first_name} ${s.last_name}`.toLowerCase();
        return (
          s.roll_number.toLowerCase().includes(search) ||
          full.includes(search) ||
          s.email.toLowerCase().includes(search) ||
          s.department.toLowerCase().includes(search)
        );
      });
    }
    if (params.department && params.department !== 'All') {
      list = list.filter((s) => s.department === params.department);
    }
    if (params.status && params.status !== 'All') {
      list = list.filter((s) => s.status === params.status);
    }
    if (params.year && params.year !== 'All') {
      list = list.filter((s) => Number(s.year_of_study) === Number(params.year));
    }

    const sortBy = params.sortBy || 'created_at';
    const dir = String(params.sortOrder || 'desc').toLowerCase() === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      const va = a[sortBy];
      const vb = b[sortBy];
      if (typeof va === 'number' && typeof vb === 'number') {
        return va === vb ? b.id - a.id : (va - vb) * dir;
      }
      const cmp = String(va ?? '').localeCompare(String(vb ?? ''));
      return cmp === 0 ? b.id - a.id : cmp * dir;
    });

    const page = Math.max(1, Number(params.page || 1));
    const limit = Math.max(1, Number(params.limit || 8));
    const total = list.length;
    const offset = (page - 1) * limit;
    return {
      students: list.slice(offset, offset + limit),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  fetchStats() {
    const list = loadStudents();
    const totalStudents = list.length;
    const activeStudents = list.filter((s) => s.status === 'Active').length;
    const graduatedStudents = list.filter((s) => s.status === 'Graduated').length;
    const averageGpa =
      totalStudents > 0
        ? Math.round((list.reduce((sum, s) => sum + Number(s.gpa), 0) / totalStudents) * 100) / 100
        : 0;

    const deptMap = new Map();
    for (const s of list) {
      const item = deptMap.get(s.department) || { department: s.department, count: 0, totalGpa: 0 };
      item.count += 1;
      item.totalGpa += Number(s.gpa);
      deptMap.set(s.department, item);
    }
    const byDepartment = Array.from(deptMap.values())
      .map((d) => ({
        department: d.department,
        count: d.count,
        avgGpa: Math.round((d.totalGpa / d.count) * 100) / 100,
      }))
      .sort((a, b) => b.count - a.count || a.department.localeCompare(b.department));

    return {
      totalStudents,
      activeStudents,
      graduatedStudents,
      averageGpa,
      departmentCount: byDepartment.length,
      byDepartment,
    };
  },

  createStudent(payload) {
    const list = loadStudents();
    if (list.some((s) => s.roll_number.toLowerCase() === payload.roll_number.toLowerCase())) {
      const err = new Error('A student with this roll number already exists.');
      err.errors = { roll_number: err.message };
      throw err;
    }
    if (list.some((s) => s.email.toLowerCase() === payload.email.toLowerCase())) {
      const err = new Error('A student with this email address already exists.');
      err.errors = { email: err.message };
      throw err;
    }
    const nextId = list.reduce((max, s) => Math.max(max, Number(s.id)), 0) + 1;
    const now = new Date().toISOString();
    const created = { ...payload, id: nextId, created_at: now, updated_at: now };
    saveStudents([created, ...list]);
    return created;
  },

  updateStudent(id, payload) {
    const list = loadStudents();
    const numId = Number(id);
    if (list.some((s) => s.id !== numId && s.roll_number.toLowerCase() === payload.roll_number.toLowerCase())) {
      const err = new Error('Another student already uses this roll number.');
      err.errors = { roll_number: err.message };
      throw err;
    }
    if (list.some((s) => s.id !== numId && s.email.toLowerCase() === payload.email.toLowerCase())) {
      const err = new Error('Another student already uses this email address.');
      err.errors = { email: err.message };
      throw err;
    }
    const updatedList = list.map((s) =>
      s.id === numId ? { ...s, ...payload, updated_at: new Date().toISOString() } : s
    );
    saveStudents(updatedList);
    return updatedList.find((s) => s.id === numId);
  },

  deleteStudent(id) {
    const numId = Number(id);
    saveStudents(loadStudents().filter((s) => s.id !== numId));
    saveAttendance(loadAttendance().filter((a) => a.student_id !== numId));
    return { message: 'Deleted' };
  },

  fetchAttendanceRegister({ date, search = '', department = 'All' } = {}) {
    const targetDate = date || formatDate(new Date());
    let students = loadStudents();
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      students = students.filter((s) => {
        const full = `${s.first_name} ${s.last_name}`.toLowerCase();
        return (
          s.roll_number.toLowerCase().includes(q) ||
          full.includes(q) ||
          s.department.toLowerCase().includes(q)
        );
      });
    }
    if (department && department !== 'All') {
      students = students.filter((s) => s.department === department);
    }

    const attMap = new Map(
      loadAttendance()
        .filter((a) => a.attendance_date === targetDate)
        .map((a) => [a.student_id, a])
    );

    const records = students
      .slice()
      .sort((a, b) => a.roll_number.localeCompare(b.roll_number))
      .map((s) => {
        const entry = attMap.get(s.id);
        return {
          student_id: s.id,
          roll_number: s.roll_number,
          first_name: s.first_name,
          last_name: s.last_name,
          email: s.email,
          department: s.department,
          year_of_study: s.year_of_study,
          academic_status: s.status,
          attendance_status: entry ? entry.status : 'Unmarked',
          remarks: entry ? entry.remarks : '',
        };
      });

    const summary = {
      total: records.length,
      present: records.filter((r) => r.attendance_status === 'Present').length,
      late: records.filter((r) => r.attendance_status === 'Late').length,
      absent: records.filter((r) => r.attendance_status === 'Absent').length,
      unmarked: records.filter((r) => r.attendance_status === 'Unmarked').length,
    };
    const marked = summary.present + summary.late + summary.absent;
    summary.attendanceRate = marked > 0 ? Math.round(((summary.present + summary.late) / marked) * 100) : 0;

    return { date: targetDate, summary, records };
  },

  saveBulkAttendance({ date, records }) {
    const all = loadAttendance();
    let nextId = all.reduce((m, a) => Math.max(m, Number(a.id)), 0) + 1;

    for (const rec of records) {
      const idx = all.findIndex(
        (a) => a.student_id === Number(rec.student_id) && a.attendance_date === date
      );
      if (idx >= 0) {
        all[idx] = { ...all[idx], status: rec.status, remarks: rec.remarks || '' };
      } else {
        all.push({
          id: nextId++,
          student_id: Number(rec.student_id),
          attendance_date: date,
          status: rec.status,
          remarks: rec.remarks || '',
        });
      }
    }
    saveAttendance(all);
    return {
      message: `Saved attendance for ${records.length} student(s) on ${date}.`,
      ...this.fetchAttendanceRegister({ date }),
    };
  },

  fetchAttendanceReports(params = {}) {
    const byId = new Map(loadStudents().map((s) => [s.id, s]));
    let logs = loadAttendance()
      .map((a) => {
        const s = byId.get(a.student_id);
        if (!s) return null;
        return {
          ...a,
          roll_number: s.roll_number,
          first_name: s.first_name,
          last_name: s.last_name,
          department: s.department,
          year_of_study: s.year_of_study,
        };
      })
      .filter(Boolean);

    if (params.startDate) logs = logs.filter((l) => l.attendance_date >= params.startDate);
    if (params.endDate) logs = logs.filter((l) => l.attendance_date <= params.endDate);
    if (params.department && params.department !== 'All') {
      logs = logs.filter((l) => l.department === params.department);
    }
    if (params.status && params.status !== 'All') {
      logs = logs.filter((l) => l.status === params.status);
    }
    if (params.studentId) {
      logs = logs.filter((l) => l.student_id === Number(params.studentId));
    }

    logs.sort(
      (a, b) =>
        b.attendance_date.localeCompare(a.attendance_date) ||
        a.roll_number.localeCompare(b.roll_number)
    );

    const presentCount = logs.filter((l) => l.status === 'Present').length;
    const lateCount = logs.filter((l) => l.status === 'Late').length;
    const absentCount = logs.filter((l) => l.status === 'Absent').length;
    const totalLogs = logs.length;
    const overallRate = totalLogs > 0 ? Math.round(((presentCount + lateCount) / totalLogs) * 100) : 0;

    const perStudent = new Map();
    for (const log of logs) {
      const cur = perStudent.get(log.student_id) || {
        student_id: log.student_id,
        roll_number: log.roll_number,
        name: `${log.first_name} ${log.last_name}`,
        department: log.department,
        present: 0,
        late: 0,
        absent: 0,
        total: 0,
      };
      cur.total += 1;
      if (log.status === 'Present') cur.present += 1;
      else if (log.status === 'Late') cur.late += 1;
      else if (log.status === 'Absent') cur.absent += 1;
      perStudent.set(log.student_id, cur);
    }

    const studentSummaries = Array.from(perStudent.values())
      .map((item) => ({
        ...item,
        rate: item.total > 0 ? Math.round(((item.present + item.late) / item.total) * 100) : 0,
      }))
      .sort((a, b) => a.roll_number.localeCompare(b.roll_number));

    return {
      summary: { totalLogs, presentCount, lateCount, absentCount, overallRate },
      studentSummaries,
      logs,
    };
  },
};
