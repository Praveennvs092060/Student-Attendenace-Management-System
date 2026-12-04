import React, { useMemo, useState } from 'react';
import { COURSES } from '../data/seedData';
import { getInitials } from '../utils/date';

const STATUS_OPTIONS = ['present', 'late', 'absent'];

export default function AttendanceRegister({
  students,
  draftAttendance,
  hasUnsavedChanges,
  onMarkStatus,
  onBulkMark,
  onSaveAttendance,
}) {
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');

  const visibleStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesCourse = courseFilter === 'all' || s.course === courseFilter;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.course.toLowerCase().includes(q);
      return matchesCourse && matchesQuery;
    });
  }, [students, search, courseFilter]);

  return (
    <div className="tab-view active">
      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <div className="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search by name or roll ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select-input"
              aria-label="Filter by course"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="all">All Courses</option>
              {COURSES.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </div>

          <div className="toolbar-actions">
            <button
              type="button"
              className="btn btn-outline-emerald"
              onClick={() => onBulkMark(visibleStudents, 'present')}
            >
              Mark All Present
            </button>
            <button
              type="button"
              className="btn btn-outline-rose"
              onClick={() => onBulkMark(visibleStudents, 'absent')}
            >
              Mark All Absent
            </button>
            <button type="button" className="btn btn-primary" onClick={onSaveAttendance}>
              Save Attendance
            </button>
          </div>
        </div>

        <div className="register-summary-strip">
          <span>
            Showing <strong>{visibleStudents.length}</strong> students
          </span>
          {hasUnsavedChanges && <span className="unsaved-pill">Unsaved changes</span>}
        </div>

        {visibleStudents.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Roll ID</th>
                  <th>Student</th>
                  <th>Course &amp; Year</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleStudents.map((student) => {
                  const currentStatus = draftAttendance[student.id] || '';
                  return (
                    <tr key={student.id}>
                      <td>
                        <span className="roll-badge">{student.rollNumber}</span>
                      </td>
                      <td>
                        <div className="student-cell">
                          <div className="avatar">{getInitials(student.name)}</div>
                          <span>{student.name}</span>
                        </div>
                      </td>
                      <td>
                        <div className="student-meta-col">
                          <span>{student.course}</span>
                          <span className="muted-sub">{student.year}</span>
                        </div>
                      </td>
                      <td>
                        <div className="status-toggle">
                          {STATUS_OPTIONS.map((statusKey) => (
                            <button
                              key={statusKey}
                              type="button"
                              data-status={statusKey}
                              className={`status-btn${currentStatus === statusKey ? ' active' : ''}`}
                              onClick={() => onMarkStatus(student.id, statusKey)}
                            >
                              {statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No matching students found. Register students first.</p>
          </div>
        )}
      </div>
    </div>
  );
}
