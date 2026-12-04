import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDeleteModal({ student, onCancel, onConfirm, deleting }) {
  if (!student) return null;

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2 id="delete-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={18} color="#dc2626" />
            Delete Student
          </h2>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: 0, lineHeight: 1.55, color: 'var(--text-secondary)' }}>
            Are you sure you want to permanently remove{' '}
            <strong style={{ color: 'var(--text)' }}>
              {student.first_name} {student.last_name}
            </strong>{' '}
            (<span className="mono">{student.roll_number}</span>)? This action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete Student'}
          </button>
        </div>
      </div>
    </div>
  );
}
