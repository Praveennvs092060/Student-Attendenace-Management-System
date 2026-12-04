import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';

function getInitials(firstName, lastName) {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
}

function getStatusClass(status) {
  return `status-pill status-${String(status || 'Active').replace(/\s+/g, '-')}`;
}

export default function StudentTable({
  students,
  loading,
  error,
  pagination,
  sortBy,
  sortOrder,
  onSort,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onRetry,
}) {
  if (loading && students.length === 0) {
    return (
      <div className="state-box">
        <h3>Loading student records...</h3>
        <p>Fetching records from the database.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box">
        <h3>Unable to load students</h3>
        <p>{error}</p>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="state-box">
        <Users size={36} strokeWidth={1.5} />
        <h3>No matching students found</h3>
        <p>Try adjusting your search query or clearing active filters, or add a new student.</p>
      </div>
    );
  }

  const renderSortHeader = (column, label) => {
    const active = sortBy === column;
    return (
      <button type="button" className="sort-btn" onClick={() => onSort(column)}>
        <span>{label}</span>
        <ArrowUpDown
          size={13}
          style={{
            opacity: active ? 1 : 0.45,
            color: active ? 'var(--primary)' : 'inherit',
            transform: active && sortOrder === 'asc' ? 'scaleY(-1)' : 'none',
          }}
        />
      </button>
    );
  };

  const { page, totalPages, total, limit } = pagination;
  const startIdx = (page - 1) * limit + 1;
  const endIdx = Math.min(page * limit, total);

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{renderSortHeader('roll_number', 'Roll No')}</th>
              <th>{renderSortHeader('first_name', 'Student')}</th>
              <th>{renderSortHeader('department', 'Department')}</th>
              <th>{renderSortHeader('year_of_study', 'Year')}</th>
              <th>{renderSortHeader('gpa', 'CGPA')}</th>
              <th>{renderSortHeader('status', 'Status')}</th>
              <th>{renderSortHeader('enrollment_date', 'Enrolled')}</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>
                  <span className="roll-pill mono">{student.roll_number}</span>
                </td>
                <td>
                  <div className="student-cell">
                    <div className="avatar">
                      {getInitials(student.first_name, student.last_name)}
                    </div>
                    <div>
                      <div
                        className="student-name"
                        role="button"
                        tabIndex={0}
                        onClick={() => onView(student)}
                        onKeyDown={(e) => e.key === 'Enter' && onView(student)}
                      >
                        {student.first_name} {student.last_name}
                      </div>
                      <div className="student-email">{student.email}</div>
                    </div>
                  </div>
                </td>
                <td>{student.department}</td>
                <td>Year {student.year_of_study}</td>
                <td>
                  <span className="gpa-badge">{Number(student.gpa).toFixed(2)}</span>
                </td>
                <td>
                  <span className={getStatusClass(student.status)}>{student.status}</span>
                </td>
                <td className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {student.enrollment_date}
                </td>
                <td>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      title="View profile"
                      aria-label={`View ${student.first_name} ${student.last_name}`}
                      onClick={() => onView(student)}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Edit student"
                      aria-label={`Edit ${student.first_name} ${student.last_name}`}
                      onClick={() => onEdit(student)}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Delete student"
                      aria-label={`Delete ${student.first_name} ${student.last_name}`}
                      onClick={() => onDelete(student)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>
          Showing <strong>{startIdx}</strong>–<strong>{endIdx}</strong> of{' '}
          <strong>{total}</strong> student{total === 1 ? '' : 's'}
        </span>

        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={16} />
            Prev
          </button>
          <span style={{ padding: '0 6px', fontWeight: 600 }}>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </>
  );
}
