import { localStore } from './localStore';

const API_BASE = import.meta.env.VITE_API_URL || './api';
let useStaticFallback = false;

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

async function request(path, options = {}) {
  const base = API_BASE.startsWith('./') ? '/api' : API_BASE;
  const res = await fetch(`${base}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data?.errors || {};
    throw err;
  }

  return data;
}

export async function getHealth() {
  try {
    const data = await request('/health');
    if (data && data.database) {
      useStaticFallback = false;
      return data;
    }
  } catch {
    // Backend unavailable (e.g. static GitHub Pages host)
  }
  useStaticFallback = true;
  return localStore.getHealth();
}

export async function fetchStudents(params = {}) {
  if (useStaticFallback) return localStore.fetchStudents(params);
  try {
    return await request(`/students${buildQuery(params)}`);
  } catch (err) {
    if (!err.status) {
      useStaticFallback = true;
      return localStore.fetchStudents(params);
    }
    throw err;
  }
}

export async function fetchStats() {
  if (useStaticFallback) return localStore.fetchStats();
  try {
    return await request('/students/stats');
  } catch (err) {
    if (!err.status) {
      useStaticFallback = true;
      return localStore.fetchStats();
    }
    throw err;
  }
}

export async function createStudent(payload) {
  if (useStaticFallback) return localStore.createStudent(payload);
  return request('/students', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateStudent(id, payload) {
  if (useStaticFallback) return localStore.updateStudent(id, payload);
  return request(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteStudent(id) {
  if (useStaticFallback) return localStore.deleteStudent(id);
  return request(`/students/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchAttendanceRegister(params = {}) {
  if (useStaticFallback) return localStore.fetchAttendanceRegister(params);
  return request(`/attendance${buildQuery(params)}`);
}

export async function saveBulkAttendance(payload) {
  if (useStaticFallback) return localStore.saveBulkAttendance(payload);
  return request('/attendance/bulk', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchAttendanceReports(params = {}) {
  if (useStaticFallback) return localStore.fetchAttendanceReports(params);
  return request(`/attendance/reports${buildQuery(params)}`);
}

function triggerCsvDownload(filename, rows) {
  const escape = (val) => {
    const s = String(val ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map((r) => r.map(escape).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportStudentsCsv(params = {}) {
  if (!useStaticFallback) {
    const base = API_BASE.startsWith('./') ? '/api' : API_BASE;
    window.location.href = `${base}/students/export${buildQuery(params)}`;
    return;
  }
  const { students } = localStore.fetchStudents({ ...params, page: 1, limit: 1000 });
  const rows = [
    ['ID', 'Roll Number', 'First Name', 'Last Name', 'Email', 'Phone', 'Department', 'Year', 'CGPA', 'Status', 'Enrollment Date', 'Address'],
    ...students.map((s) => [
      s.id, s.roll_number, s.first_name, s.last_name, s.email, s.phone, s.department, s.year_of_study, Number(s.gpa).toFixed(2), s.status, s.enrollment_date, s.address,
    ]),
  ];
  triggerCsvDownload('students-export.csv', rows);
}

export function exportAttendanceCsv(params = {}) {
  if (!useStaticFallback) {
    const base = API_BASE.startsWith('./') ? '/api' : API_BASE;
    window.location.href = `${base}/attendance/export${buildQuery(params)}`;
    return;
  }
  const { logs } = localStore.fetchAttendanceReports(params);
  const rows = [
    ['Date', 'Roll Number', 'Student Name', 'Department', 'Year', 'Attendance Status', 'Remarks'],
    ...logs.map((l) => [
      l.attendance_date, l.roll_number, `${l.first_name} ${l.last_name}`, l.department, l.year_of_study, l.status, l.remarks,
    ]),
  ];
  triggerCsvDownload('attendance-report.csv', rows);
}
