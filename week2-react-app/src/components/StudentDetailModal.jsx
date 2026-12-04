import React from 'react';
import { getInitials } from '../utils/date';

export default function StudentDetailModal({ student, attendance, onClose, onEdit }) {
  if (!student) return null;

  let presentCount = 0;
  let lateCount = 0;
  let absentCount = 0;

  Object.values(attendance).forEach((dayMap) => {
    const status = dayMap[student.id];
    if (status === 'present') presentCount++;
    else if (status === 'late') lateCount++;
    else if (status === 'absent') absentCount++;
  });

  const totalMarked = presentCount + lateCount + absentCount;
  const attendanceRate =
    totalMarked > 0 ? Math.round(((presentCount + lateCount) / totalMarked) * 100) : 0;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detailModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-wide">
        <div className="detail-header">
          <div className="detail-identity">
            <div className="avatar avatar-lg">{getInitials(student.name)}</div>
            <div>
              <h3 className="modal-title" id="detailModalTitle">
                {student.name}
              </h3>
              <span className="roll-badge">{student.rollNumber}</span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close student details"
          >
            ✕
          </button>
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Course / Department</span>
            <strong>{student.course}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Year / Semester</span>
            <strong>{student.year}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Email Address</span>
            <strong>{student.email}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Phone Number</span>
            <strong>{student.phone}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Gender</span>
            <strong>{student.gender}</strong>
          </div>
          <div className="detail-item">
            <span className="detail-label">Registered Date</span>
            <strong>{student.registeredAt || '—'}</strong>
          </div>
        </div>

        <div className="detail-attendance-box">
          <div className="detail-att-header">
            <span>Attendance Summary</span>
            <strong>{attendanceRate}% overall</strong>
          </div>
          <div className="detail-att-pills">
            <span className="status-pill present">Present: {presentCount}</span>
            <span className="status-pill late">Late: {lateCount}</span>
            <span className="status-pill absent">Absent: {absentCount}</span>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onEdit(student);
            }}
          >
            Edit Student
          </button>
        </div>
      </div>
    </div>
  );
}
