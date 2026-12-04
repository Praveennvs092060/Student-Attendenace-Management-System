import { X, Pencil, Trash2 } from 'lucide-react';

export default function StudentDetailDrawer({ student, onClose, onEdit, onDelete }) {
  if (!student) return null;

  const initials = `${student.first_name?.[0] || ''}${student.last_name?.[0] || ''}`.toUpperCase();

  return (
    <div className="drawer-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Student Profile</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-profile">
          <div className="drawer-avatar">{initials}</div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
              {student.first_name} {student.last_name}
            </h3>
            <p className="mono" style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {student.roll_number}
            </p>
          </div>
        </div>

        <div className="detail-list">
          <div className="detail-item">
            <span className="detail-key">Email</span>
            <span className="detail-val">{student.email}</span>
          </div>
          <div className="detail-item">
            <span className="detail-key">Phone</span>
            <span className="detail-val">{student.phone || 'Not provided'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-key">Department</span>
            <span className="detail-val">{student.department}</span>
          </div>
          <div className="detail-item">
            <span className="detail-key">Year of Study</span>
            <span className="detail-val">Year {student.year_of_study}</span>
          </div>
          <div className="detail-item">
            <span className="detail-key">CGPA</span>
            <span className="detail-val">{Number(student.gpa).toFixed(2)} / 10.00</span>
          </div>
          <div className="detail-item">
            <span className="detail-key">Status</span>
            <span className="detail-val">{student.status}</span>
          </div>
          <div className="detail-item">
            <span className="detail-key">Enrollment Date</span>
            <span className="detail-val mono">{student.enrollment_date}</span>
          </div>
          <div className="detail-item">
            <span className="detail-key">Address</span>
            <span className="detail-val">{student.address || 'Not provided'}</span>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              onClose();
              onDelete(student);
            }}
          >
            <Trash2 size={15} />
            Delete
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              onEdit(student);
            }}
          >
            <Pencil size={15} />
            Edit Record
          </button>
        </div>
      </aside>
    </div>
  );
}
