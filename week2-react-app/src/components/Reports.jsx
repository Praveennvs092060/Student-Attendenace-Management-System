import React, { useMemo, useState } from 'react';

export default function Reports({ students, attendance, onExportRows }) {
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const studentMap = new Map(students.map((s) => [s.id, s]));
    const result = [];

    Object.keys(attendance)
      .sort((a, b) => b.localeCompare(a))
      .forEach((date) => {
        if (startDate && date < startDate) return;
        if (endDate && date > endDate) return;

        const dayMap = attendance[date] || {};
        Object.entries(dayMap).forEach(([studentId, status]) => {
          const student = studentMap.get(studentId);
          if (!student) return;
          if (statusFilter !== 'all' && status !== statusFilter) return;

          if (
            q &&
            !student.name.toLowerCase().includes(q) &&
            !student.rollNumber.toLowerCase().includes(q) &&
            !student.course.toLowerCase().includes(q)
          ) {
            return;
          }

          result.push({
            key: `${date}_${studentId}`,
            date,
            rollNumber: student.rollNumber,
            name: student.name,
            course: student.course,
            status,
          });
        });
      });

    return result;
  }, [students, attendance, search, startDate, endDate, statusFilter]);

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
                placeholder="Filter by student, roll ID, or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="date-range-group">
              <label htmlFor="reportStart">From</label>
              <input
                id="reportStart"
                type="date"
                className="date-input-sm"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <label htmlFor="reportEnd">To</label>
              <input
                id="reportEnd"
                type="date"
                className="date-input-sm"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <select
              className="select-input"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
            </select>
          </div>

          <div className="toolbar-actions">
            <button type="button" className="btn btn-primary" onClick={() => onExportRows(rows)}>
              Export CSV
            </button>
          </div>
        </div>

        {rows.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Roll ID</th>
                  <th>Student Name</th>
                  <th>Course</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td>{row.date}</td>
                    <td>
                      <span className="roll-badge">{row.rollNumber}</span>
                    </td>
                    <td>{row.name}</td>
                    <td>{row.course}</td>
                    <td>
                      <span className={`status-pill ${row.status}`}>{row.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No attendance records match your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
