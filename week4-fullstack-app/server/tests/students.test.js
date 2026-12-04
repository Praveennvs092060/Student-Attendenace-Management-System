const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

process.env.DB_MODE = 'memory';

const { initDatabase } = require('../src/config/db');
const { createApp } = require('../src/app');
const { resetMemoryStore } = require('../src/repositories/studentRepository');
const { resetMemoryAttendance } = require('../src/repositories/attendanceRepository');

let server;
let baseUrl;

describe('ScholarSync Students API', () => {
  before(async () => {
    await initDatabase();
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  beforeEach(() => {
    resetMemoryStore(true);
    resetMemoryAttendance(true);
  });

  it('GET /api/health returns ok and database status', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.database.driver, 'memory');
  });

  it('GET /api/students lists seeded students with pagination', async () => {
    const res = await fetch(`${baseUrl}/students?page=1&limit=5`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.students.length, 5);
    assert.equal(body.pagination.total, 12);
    assert.equal(body.pagination.totalPages, 3);
  });

  it('GET /api/students supports search and multi-criteria filtering', async () => {
    const searchRes = await fetch(`${baseUrl}/students?search=Aarav`);
    assert.equal(searchRes.status, 200);
    const searchBody = await searchRes.json();
    assert.equal(searchBody.students.length, 1);
    assert.equal(searchBody.students[0].roll_number, 'CS2024001');

    const filterRes = await fetch(`${baseUrl}/students?department=Computer%20Science&status=Active`);
    assert.equal(filterRes.status, 200);
    const filterBody = await filterRes.json();
    assert.equal(filterBody.students.length, 2);
    assert.ok(filterBody.students.every((s) => s.department === 'Computer Science' && s.status === 'Active'));
  });

  it('POST /api/students creates a student and retrieves it by ID', async () => {
    const payload = {
      roll_number: 'cs2026099',
      first_name: 'Ishaan',
      last_name: 'Kulkarni',
      email: 'ishaan.kulkarni@scholarsync.edu',
      phone: '+91 98220 11111',
      department: 'Computer Science',
      year_of_study: 2,
      gpa: 9.1,
      status: 'Active',
      enrollment_date: '2026-08-01',
      address: 'Pune, Maharashtra',
    };

    const createRes = await fetch(`${baseUrl}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.roll_number, 'CS2026099');
    assert.equal(created.gpa, 9.1);

    const getRes = await fetch(`${baseUrl}/students/${created.id}`);
    assert.equal(getRes.status, 200);
    const fetched = await getRes.json();
    assert.equal(fetched.email, payload.email);
  });

  it('POST /api/students rejects invalid input and duplicate roll numbers', async () => {
    const badRes = await fetch(`${baseUrl}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roll_number: 'X',
        first_name: 'A',
        last_name: '',
        email: 'not-an-email',
        department: 'Computer Science',
        year_of_study: 9,
        gpa: 12.5,
        enrollment_date: 'invalid',
      }),
    });
    assert.equal(badRes.status, 400);
    const badBody = await badRes.json();
    assert.ok(badBody.errors.roll_number);
    assert.ok(badBody.errors.email);
    assert.ok(badBody.errors.gpa);

    const dupRes = await fetch(`${baseUrl}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roll_number: 'CS2024001',
        first_name: 'Test',
        last_name: 'Dup',
        email: 'unique.student@scholarsync.edu',
        department: 'Computer Science',
        year_of_study: 1,
        gpa: 8.0,
        status: 'Active',
        enrollment_date: '2026-08-01',
      }),
    });
    assert.equal(dupRes.status, 409);
  });

  it('PUT /api/students/:id updates a student record', async () => {
    const updateRes = await fetch(`${baseUrl}/students/1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gpa: 9.55,
        status: 'Graduated',
      }),
    });
    assert.equal(updateRes.status, 200);
    const updated = await updateRes.json();
    assert.equal(updated.gpa, 9.55);
    assert.equal(updated.status, 'Graduated');
  });

  it('GET /api/students/stats and /export return analytics and CSV', async () => {
    const statsRes = await fetch(`${baseUrl}/students/stats`);
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();
    assert.equal(stats.totalStudents, 12);
    assert.ok(stats.averageGpa > 0);
    assert.ok(Array.isArray(stats.byDepartment));

    const csvRes = await fetch(`${baseUrl}/students/export?department=Data%20Science`);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers.get('content-type'), /text\/csv/);
    const csvText = await csvRes.text();
    assert.match(csvText, /Roll Number,First Name/);
    assert.match(csvText, /DS2023003/);
  });

  it('DELETE /api/students/:id deletes a student and returns 404 thereafter', async () => {
    const delRes = await fetch(`${baseUrl}/students/1`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const getRes = await fetch(`${baseUrl}/students/1`);
    assert.equal(getRes.status, 404);
  });

  it('GET /api/attendance, POST /api/attendance/bulk, and GET /api/attendance/reports work end-to-end', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const regRes = await fetch(`${baseUrl}/attendance?date=${today}`);
    assert.equal(regRes.status, 200);
    const regBody = await regRes.json();
    assert.equal(regBody.records.length, 12);

    const saveRes = await fetch(`${baseUrl}/attendance/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: today,
        records: [
          { student_id: 1, status: 'Present', remarks: 'On time' },
          { student_id: 2, status: 'Late', remarks: 'Traffic' },
          { student_id: 3, status: 'Absent', remarks: 'Medical leave' },
        ],
      }),
    });
    assert.equal(saveRes.status, 200);
    const saveBody = await saveRes.json();
    assert.ok(saveBody.summary.present >= 1);

    const repRes = await fetch(`${baseUrl}/attendance/reports?startDate=${today}&endDate=${today}`);
    assert.equal(repRes.status, 200);
    const repBody = await repRes.json();
    assert.ok(repBody.summary.totalLogs >= 3);
    assert.ok(Array.isArray(repBody.studentSummaries));

    const csvRes = await fetch(`${baseUrl}/attendance/export`);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers.get('content-type'), /text\/csv/);
  });
});
