import React from 'react';

export default function ConfirmModal({ modalState, onCancel, onConfirm }) {
  if (!modalState.open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-card">
        <h3 className="modal-title" id="confirmTitle">
          {modalState.title}
        </h3>
        <p className="modal-message">{modalState.message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {modalState.proceedLabel || 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
