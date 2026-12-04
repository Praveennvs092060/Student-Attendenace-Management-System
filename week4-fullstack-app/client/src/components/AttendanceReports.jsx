import { useCallback, useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { fetchAttendanceReports } from '../services/api';
import { DEPARTMENTS } from './SearchFilterBar';

export default function AttendanceReports({ onExportAttendance, onToast }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [department, setDepartment] = useState('All');
  const [status, setStatus] = useState('All');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAttendanceReports({
        startDate,
        endDate,
        department,
        status,
      });
      setReport(data);
    } catch (err) {
      onToast(err.message || 'Failed to load attendance reports.', 'error');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, department, status, onToast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const summary = report?.summary || {
    totalLogs: 0,
    presentCount: 0,
    lateCount: 0,
    absentCount: 0,
    overallRate: 0,
  };
  const studentSummaries = report?.studentSummaries || [];
  const logs = report?.logs || [];

  const handleReset = () => {
    setStartDate('');
    setEndDate('');
    setDepartment('All');
    setStatus('All');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="stats-grid" aria-label="Attendance Report Metrics">
        <article className="stat-card">
          <span className="stat-label">Total Logged Entries</span>
          <div className="stat-value">{summary.totalLogs}</div>
          <div className="stat-foot">Filtered attendance records</div>
        </article>
        <article className="stat-card">
          <span className="stat-label">Overall Attendance</span>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>
            {summary.overallRate}%
          </div>
          <div className="stat-foot">Present + Late / Total</div>
        </article>
        <article className="stat-card">
          <span className="stat-label">Present / Late</span>
          <div className="stat-value" style={{ color: 'var(--success-text)' }}>
            {summary.presentCount} / {summary.lateCount}
          </div>
          <div className="stat-foot">Attended sessions</div>
        </article>
        <article className="stat-card">
          <span className="stat-label">Absences</span>
          <div className="stat-value" style={{ color: 'var(--danger-text)' }}>
            {summary.absentCount}
          </div>
          <div className="stat-foot">Recorded absences</div>
        </article>
      </section>

      <section className="panel">
        <div className="toolbar">
          <div className="filters-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              From
              <input
                type="date"
                className="input"
                style={{ width: 'auto' }}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              To
              <input
                type="date"
                className="input"
                style={{ width: 'auto' }}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
            <select
              className="select"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
            </select>
            {(startDate || endDate || department !== 'All' || status !== 'All') && (
              <button type="button" className="btn btn-ghost" onClick={handleReset}>
                <RotateCcw size={15} />
                Reset
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onExportAttendance({ startDate, endDate, department, status })}
          >
            <Download size={15} />
            Export Attendance CSV
          </button>
        </div>

        {loading ? (
          <div className="state-box">
            <h3>Loading attendance reports...</h3>
          </div>
        ) : studentSummaries.length === 0 ? (
          <div className="state-box">
            <h3>No attendance records match the selected filters</h3>
            <p>Mark attendance in the Attendance Register or broaden your date range.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Present</th>
                  <th>Late</th>
                  <th>Absent</th>
                  <th>Attendance Rate</th>
                </tr>
              </thead>
              <tbody>
                {studentSummaries.map((row) => (
                  <tr key={row.student_id}>
                    <td>
                      <span className="roll-pill mono">{row.roll_number}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{row.name}</td>
                    <td>{row.department}</td>
                    <td style={{ color: 'var(--success-text)', fontWeight: 600 }}>{row.present}</td>
                    <td style={{ color: 'var(--warning-text)', fontWeight: 600 }}>{row.late}</td>
                    <td style={{ color: 'var(--danger-text)', fontWeight: 600 }}>{row.absent}</td>
                    <td style={{ minWidth: 160 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="rate-bar-track">
                          <div
                            className="rate-bar-fill"
                            style={{
                              width: `${row.rate}%`,
                              background:
                                row.rate >= 75
                                  ? 'var(--success-text)'
                                  : row.rate >= 50
                                    ? 'var(--warning-text)'
                                    : 'var(--danger-text)',
                            }}
                          />
                        </div>
                        <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                          {row.rate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {logs.length > 0 && (
        <section className="panel" aria-label="Recent Attendance History">
          <div className="toolbar">
            <strong style={{ fontSize: '0.92rem' }}>Detailed Attendance History ({logs.length})</strong>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Roll No</th>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {logs.slice(0, 30).map((log) => (
                  <tr key={log.id}>
                    <td className="mono" style={{ fontSize: '0.8rem' }}>
                      {log.attendance_date}
                    </td>
                    <td>
                      <span className="roll-pill mono">{log.roll_number}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {log.first_name} {log.last_name}
                    </td>
                    <td>{log.department}</td>
                    <td>
                      <span className={`status-pill att-badge-${log.status.toLowerCase()}`}>
                        {log.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{log.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
