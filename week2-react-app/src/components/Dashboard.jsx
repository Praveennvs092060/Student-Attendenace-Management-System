import React from 'react';
import { formatDisplayDate } from '../utils/date';

const RING_CIRCUMFERENCE = 2 * Math.PI * 66;

export default function Dashboard({
  students,
  attendance,
  selectedDate,
  onNavigate,
  onExportCsv,
}) {
  const total = students.length;
  const courses = new Set(students.map((s) => s.course).filter(Boolean));
  const dayRecord = attendance[selectedDate] || {};

  let present = 0;
  let late = 0;
  let absent = 0;

  students.forEach((s) => {
    const status = dayRecord[s.id];
    if (status === 'present') present++;
    else if (status === 'late') late++;
    else if (status === 'absent') absent++;
  });

  const marked = present + late + absent;
  const unmarked = Math.max(0, total - marked);
  const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
  const ringOffset = RING_CIRCUMFERENCE - (rate / 100) * RING_CIRCUMFERENCE;
  const pct = (count) => (total > 0 ? `${(count / total) * 100}%` : '0%');

  return (
    <div className="tab-view active">
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Total Students</span>
            <span className="stat-icon icon-indigo">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
            </span>
          </div>
          <div className="stat-value">{total}</div>
          <div className="stat-meta">
            Across {courses.size} {courses.size === 1 ? 'course' : 'courses'}
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Present</span>
            <span className="stat-icon icon-emerald">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
          </div>
          <div className="stat-value text-emerald">{present}</div>
          <div className="stat-meta">{formatDisplayDate(selectedDate)}</div>
        </article>

        <article className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Absent</span>
            <span className="stat-icon icon-rose">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </span>
          </div>
          <div className="stat-value text-rose">{absent}</div>
          <div className="stat-meta">{late} late</div>
        </article>

        <article className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Attendance Rate</span>
            <span className="stat-icon icon-amber">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </span>
          </div>
          <div className="stat-value">{rate}%</div>
          <div className="stat-meta">
            {marked} of {total} marked
          </div>
        </article>
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Daily Attendance Breakdown</h2>
              <p className="card-subtitle">Summary for {formatDisplayDate(selectedDate)}</p>
            </div>
          </div>
          <div className="breakdown-body">
            <div className="ring-container">
              <svg className="progress-ring" width="160" height="160" viewBox="0 0 160 160">
                <circle className="ring-bg" cx="80" cy="80" r="66" />
                <circle
                  className="ring-fill"
                  cx="80"
                  cy="80"
                  r="66"
                  style={{ strokeDashoffset: ringOffset }}
                />
              </svg>
              <div className="ring-center">
                <span className="ring-percent">{rate}%</span>
                <span className="ring-label">Attendance</span>
              </div>
            </div>

            <div className="breakdown-bars">
              <div className="bar-item">
                <div className="bar-label-row">
                  <span>
                    <span className="dot dot-emerald" /> Present
                  </span>
                  <strong>{present}</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill fill-emerald" style={{ width: pct(present) }} />
                </div>
              </div>
              <div className="bar-item">
                <div className="bar-label-row">
                  <span>
                    <span className="dot dot-amber" /> Late
                  </span>
                  <strong>{late}</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill fill-amber" style={{ width: pct(late) }} />
                </div>
              </div>
              <div className="bar-item">
                <div className="bar-label-row">
                  <span>
                    <span className="dot dot-rose" /> Absent
                  </span>
                  <strong>{absent}</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill fill-rose" style={{ width: pct(absent) }} />
                </div>
              </div>
              <div className="bar-item">
                <div className="bar-label-row">
                  <span>
                    <span className="dot dot-muted" /> Unmarked
                  </span>
                  <strong>{unmarked}</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill fill-muted" style={{ width: pct(unmarked) }} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Quick Actions</h2>
              <p className="card-subtitle">Jump right into student or attendance tasks</p>
            </div>
          </div>
          <div className="quick-actions">
            <button
              type="button"
              className="action-tile"
              onClick={() => onNavigate('students')}
            >
              <span className="action-icon icon-emerald">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="8.5" cy="7" r="4" />
                  <line x1="20" y1="8" x2="20" y2="14" />
                  <line x1="23" y1="11" x2="17" y2="11" />
                </svg>
              </span>
              <div className="action-info">
                <strong>Register New Student</strong>
                <span>Add, search, view, edit, or delete students</span>
              </div>
            </button>

            <button
              type="button"
              className="action-tile"
              onClick={() => onNavigate('register')}
            >
              <span className="action-icon icon-indigo">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
              </span>
              <div className="action-info">
                <strong>Take Daily Attendance</strong>
                <span>Mark present, late, or absent for {formatDisplayDate(selectedDate)}</span>
              </div>
            </button>

            <button type="button" className="action-tile" onClick={onExportCsv}>
              <span className="action-icon icon-amber">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </span>
              <div className="action-info">
                <strong>Export Attendance CSV</strong>
                <span>Download complete attendance records</span>
              </div>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
