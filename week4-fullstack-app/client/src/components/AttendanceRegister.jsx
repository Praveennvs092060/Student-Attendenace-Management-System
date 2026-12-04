import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCheck, Save, Search, UserX } from 'lucide-react';
import { fetchAttendanceRegister, saveBulkAttendance } from '../services/api';
import { DEPARTMENTS } from './SearchFilterBar';

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function AttendanceRegister({ onToast }) {
  const [date, setDate] = useState(todayIso);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [records, setRecords] = useState([]);
  const [draftStatuses, setDraftStatuses] = useState({});
  const [draftRemarks, setDraftRemarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadRegister = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAttendanceRegister({ date, search, department });
      setRecords(data.records || []);
      const nextStatuses = {};
      const nextRemarks = {};
      for (const rec of data.records || []) {
        nextStatuses[rec.student_id] = rec.attendance_status;
        nextRemarks[rec.student_id] = rec.remarks || '';
      }
      setDraftStatuses(nextStatuses);
      setDraftRemarks(nextRemarks);
    } catch (err) {
      onToast(err.message || 'Failed to load attendance register.', 'error');
    } finally {
      setLoading(false);
    }
  }, [date, search, department, onToast]);

  useEffect(() => {
    loadRegister();
  }, [loadRegister]);

  const summary = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let unmarked = 0;
    for (const rec of records) {
      const st = draftStatuses[rec.student_id] || 'Unmarked';
      if (st === 'Present') present += 1;
      else if (st === 'Late') late += 1;
      else if (st === 'Absent') absent += 1;
      else unmarked += 1;
    }
    const marked = present + late + absent;
    const rate = marked > 0 ? Math.round(((present + late) / marked) * 100) : 0;
    return { total: records.length, present, late, absent, unmarked, rate };
  }, [records, draftStatuses]);

  const setStudentStatus = (studentId, status) => {
    setDraftStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    const next = { ...draftStatuses };
    for (const rec of records) {
      next[rec.student_id] = status;
    }
    setDraftStatuses(next);
  };

  const handleSave = async () => {
    const payloadRecords = records
      .map((rec) => ({
        student_id: rec.student_id,
        status: draftStatuses[rec.student_id],
        remarks: draftRemarks[rec.student_id] || '',
      }))
      .filter((r) => ['Present', 'Late', 'Absent'].includes(r.status));

    if (payloadRecords.length === 0) {
      onToast('Mark at least one student as Present, Late, or Absent before saving.', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await saveBulkAttendance({ date, records: payloadRecords });
      onToast(res.message || `Attendance saved for ${date}.`);
      await loadRegister();
    } catch (err) {
      onToast(err.message || 'Failed to save attendance.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="stats-grid" aria-label="Daily Attendance Summary">
        <article className="stat-card">
          <span className="stat-label">Roster Shown</span>
          <div className="stat-value">{summary.total}</div>
          <div className="stat-foot">{summary.unmarked} unmarked</div>
        </article>
        <article className="stat-card">
          <span className="stat-label">Present</span>
          <div className="stat-value" style={{ color: 'var(--success-text)' }}>
            {summary.present}
          </div>
          <div className="stat-foot">On-time attendance</div>
        </article>
        <article className="stat-card">
          <span className="stat-label">Late</span>
          <div className="stat-value" style={{ color: 'var(--warning-text)' }}>
            {summary.late}
          </div>
          <div className="stat-foot">Counted as attended</div>
        </article>
        <article className="stat-card">
          <span className="stat-label">Attendance Rate</span>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>
            {summary.rate}%
          </div>
          <div className="stat-foot">{summary.absent} absent on {date}</div>
        </article>
      </section>

      <section className="panel" aria-label="Daily Attendance Register">
        <div className="toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={16} color="var(--text-muted)" />
              <input
                type="date"
                className="input"
                style={{ width: 'auto' }}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-label="Attendance Date"
              />
            </div>

            <div className="search-box" style={{ maxWidth: 300 }}>
              <Search size={16} className="search-icon" />
              <input
                type="search"
                className="input"
                placeholder="Search student or roll no..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select"
              style={{ width: 'auto', minWidth: 160 }}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              aria-label="Filter register by department"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="filters-group">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => markAll('Present')}
              disabled={records.length === 0}
            >
              <CheckCheck size={15} />
              All Present
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => markAll('Absent')}
              disabled={records.length === 0}
            >
              <UserX size={15} />
              All Absent
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving || records.length === 0}
            >
              <Save size={15} />
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="state-box">
            <h3>Loading attendance register...</h3>
          </div>
        ) : records.length === 0 ? (
          <div className="state-box">
            <h3>No students found</h3>
            <p>Adjust your search or department filter to mark attendance.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Attendance Status</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => {
                  const activeStatus = draftStatuses[rec.student_id] || 'Unmarked';
                  return (
                    <tr key={rec.student_id}>
                      <td>
                        <span className="roll-pill mono">{rec.roll_number}</span>
                      </td>
                      <td>
                        <div className="student-name">
                          {rec.first_name} {rec.last_name}
                        </div>
                        <div className="student-email">Year {rec.year_of_study} • {rec.academic_status}</div>
                      </td>
                      <td>{rec.department}</td>
                      <td>
                        <div className="att-toggle-group" role="group" aria-label={`Attendance for ${rec.first_name}`}>
                          {['Present', 'Late', 'Absent'].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              className={`att-pill att-${opt.toLowerCase()} ${
                                activeStatus === opt ? 'selected' : ''
                              }`}
                              onClick={() => setStudentStatus(rec.student_id, opt)}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td style={{ minWidth: 210 }}>
                        <input
                          type="text"
                          className="input"
                          style={{ padding: '6px 10px', fontSize: '0.82rem' }}
                          placeholder="Optional note..."
                          value={draftRemarks[rec.student_id] || ''}
                          onChange={(e) =>
                            setDraftRemarks((prev) => ({
                              ...prev,
                              [rec.student_id]: e.target.value,
                            }))
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
