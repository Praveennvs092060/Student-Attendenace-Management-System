import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEPARTMENTS, STATUSES } from './SearchFilterBar';

const EMPTY_FORM = {
  roll_number: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  department: 'Computer Science',
  year_of_study: '1',
  gpa: '8.00',
  status: 'Active',
  enrollment_date: new Date().toISOString().slice(0, 10),
  address: '',
};

export default function StudentModal({ isOpen, student, onClose, onSave, saving }) {
  const isEdit = Boolean(student);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (student) {
      setForm({
        roll_number: student.roll_number || '',
        first_name: student.first_name || '',
        last_name: student.last_name || '',
        email: student.email || '',
        phone: student.phone || '',
        department: student.department || 'Computer Science',
        year_of_study: String(student.year_of_study ?? 1),
        gpa: String(student.gpa ?? 0),
        status: student.status || 'Active',
        enrollment_date: student.enrollment_date || new Date().toISOString().slice(0, 10),
        address: student.address || '',
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        enrollment_date: new Date().toISOString().slice(0, 10),
      });
    }
    setErrors({});
  }, [isOpen, student]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateClient = () => {
    const nextErrors = {};
    if (!form.roll_number.trim()) nextErrors.roll_number = 'Roll number is required.';
    if (form.first_name.trim().length < 2)
      nextErrors.first_name = 'First name must be at least 2 characters.';
    if (!form.last_name.trim()) nextErrors.last_name = 'Last name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      nextErrors.email = 'Valid email address is required.';
    const gpaVal = Number(form.gpa);
    if (Number.isNaN(gpaVal) || gpaVal < 0 || gpaVal > 10)
      nextErrors.gpa = 'CGPA must be between 0.00 and 10.00.';
    if (!form.enrollment_date) nextErrors.enrollment_date = 'Enrollment date is required.';
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    try {
      await onSave({
        ...form,
        roll_number: form.roll_number.trim().toUpperCase(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        year_of_study: Number(form.year_of_study),
        gpa: Number(form.gpa),
      });
    } catch (err) {
      if (err.errors && Object.keys(err.errors).length > 0) {
        setErrors(err.errors);
      } else {
        setErrors({ _form: err.message || 'Failed to save student record.' });
      }
    }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="student-modal-title">
      <div className="modal">
        <div className="modal-header">
          <h2 id="student-modal-title">
            {isEdit ? `Edit Student — ${student.roll_number}` : 'Add New Student'}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {errors._form && (
              <div
                style={{
                  marginBottom: 14,
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--danger-bg)',
                  color: 'var(--danger-text)',
                  fontSize: '0.85rem',
                }}
              >
                {errors._form}
              </div>
            )}

            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="roll_number">
                  Roll Number *
                </label>
                <input
                  id="roll_number"
                  className={`input mono ${errors.roll_number ? 'error' : ''}`}
                  placeholder="e.g. CS2026015"
                  value={form.roll_number}
                  onChange={(e) => handleChange('roll_number', e.target.value)}
                />
                {errors.roll_number && <span className="field-error">{errors.roll_number}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="enrollment_date">
                  Enrollment Date *
                </label>
                <input
                  id="enrollment_date"
                  type="date"
                  className={`input ${errors.enrollment_date ? 'error' : ''}`}
                  value={form.enrollment_date}
                  onChange={(e) => handleChange('enrollment_date', e.target.value)}
                />
                {errors.enrollment_date && (
                  <span className="field-error">{errors.enrollment_date}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="first_name">
                  First Name *
                </label>
                <input
                  id="first_name"
                  className={`input ${errors.first_name ? 'error' : ''}`}
                  placeholder="First name"
                  value={form.first_name}
                  onChange={(e) => handleChange('first_name', e.target.value)}
                />
                {errors.first_name && <span className="field-error">{errors.first_name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="last_name">
                  Last Name *
                </label>
                <input
                  id="last_name"
                  className={`input ${errors.last_name ? 'error' : ''}`}
                  placeholder="Last name"
                  value={form.last_name}
                  onChange={(e) => handleChange('last_name', e.target.value)}
                />
                {errors.last_name && <span className="field-error">{errors.last_name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="email">
                  Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  className={`input ${errors.email ? 'error' : ''}`}
                  placeholder="student@scholarsync.edu"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="phone">
                  Phone Number
                </label>
                <input
                  id="phone"
                  className={`input ${errors.phone ? 'error' : ''}`}
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="department">
                  Department *
                </label>
                <select
                  id="department"
                  className="select"
                  value={form.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="year_of_study">
                  Year of Study *
                </label>
                <select
                  id="year_of_study"
                  className="select"
                  value={form.year_of_study}
                  onChange={(e) => handleChange('year_of_study', e.target.value)}
                >
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                  <option value="3">Year 3</option>
                  <option value="4">Year 4</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="gpa">
                  CGPA (0.00 – 10.00) *
                </label>
                <input
                  id="gpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  className={`input ${errors.gpa ? 'error' : ''}`}
                  value={form.gpa}
                  onChange={(e) => handleChange('gpa', e.target.value)}
                />
                {errors.gpa && <span className="field-error">{errors.gpa}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="status">
                  Academic Status *
                </label>
                <select
                  id="status"
                  className="select"
                  value={form.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="address">
                  City / Address
                </label>
                <input
                  id="address"
                  className="input"
                  placeholder="City, State"
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
