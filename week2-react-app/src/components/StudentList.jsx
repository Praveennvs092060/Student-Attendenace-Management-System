import React, { useMemo, useState } from 'react';
import { getInitials } from '../utils/date';
import { COURSES } from '../data/seedData';

export default function StudentList({
  students,
  onViewStudent,
  onEditStudent,
  onDeleteStudent,
}) {
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesCourse = courseFilter === 'all' || s.course === courseFilter;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.course.toLowerCase().includes(q) ||
        s.phone.includes(q);
      return matchesCourse && matchesQuery;
    });
  }, [students, search, courseFilter]);

  return (
    <section className="card">
      <div className="toolbar">
        <div className="toolbar-filters">
          <div className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search name, roll ID, email, phone..."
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
            {COURSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-actions">
          <span className="count-badge">
            {filteredStudents.length} of {students.length} students
          </span>
        </div>
      </div>

      {filteredStudents.length > 0 ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll ID</th>
                <th>Student</th>
                <th>Course &amp; Year</th>
                <th>Contact</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <span className="roll-badge">{student.rollNumber}</span>
                  </td>
                  <td>
                    <div className="student-cell">
                      <div className="avatar">{getInitials(student.name)}</div>
                      <div className="student-meta-col">
                        <strong>{student.name}</strong>
                        <span className="muted-sub">{student.gender}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="student-meta-col">
                      <span>{student.course}</span>
                      <span className="muted-sub">{student.year}</span>
                    </div>
                  </td>
                  <td>
                    <div className="student-meta-col">
                      <span>{student.email}</span>
                      <span className="muted-sub">{student.phone}</span>
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onViewStudent(student)}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onEditStudent(student)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="icon-btn delete"
                        onClick={() => onDeleteStudent(student)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <p>No students match your search or filter criteria.</p>
        </div>
      )}
    </section>
  );
}
