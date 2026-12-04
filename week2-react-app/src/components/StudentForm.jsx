import React, { useEffect, useState } from 'react';
import { COURSES, GENDERS, YEARS } from '../data/seedData';
import { validateStudentForm } from '../utils/validation';

const EMPTY_VALUES = {
  name: '',
  rollNumber: '',
  email: '',
  phone: '',
  course: '',
  year: '',
  gender: '',
};

export default function StudentForm({
  existingStudents,
  editingStudent,
  onSaveStudent,
  onCancelEdit,
}) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (editingStudent) {
      setValues({
        name: editingStudent.name || '',
        rollNumber: editingStudent.rollNumber || '',
        email: editingStudent.email || '',
        phone: editingStudent.phone || '',
        course: editingStudent.course || '',
        year: editingStudent.year || '',
        gender: editingStudent.gender || '',
      });
      setErrors({});
      setTouched({});
    } else {
      setValues(EMPTY_VALUES);
      setErrors({});
      setTouched({});
    }
  }, [editingStudent]);

  const runValidation = (nextValues) =>
    validateStudentForm(nextValues, existingStudents, editingStudent?.id || '');

  const handleChange = (field, rawValue) => {
    const nextValues = { ...values, [field]: rawValue };
    setValues(nextValues);

    if (touched[field]) {
      const nextErrors = runValidation(nextValues);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = runValidation(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const allTouched = Object.keys(EMPTY_VALUES).reduce((acc, k) => ({ ...acc, [k]: true }), {});
    setTouched(allTouched);

    const validationErrors = runValidation(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const cleaned = {
      name: values.name.trim(),
      rollNumber: values.rollNumber.trim(),
      email: values.email.trim(),
      phone: values.phone.replace(/\D/g, ''),
      course: values.course,
      year: values.year,
      gender: values.gender,
    };

    onSaveStudent(cleaned, editingStudent?.id || null);
    if (!editingStudent) {
      setValues(EMPTY_VALUES);
      setErrors({});
      setTouched({});
    }
  };

  const handleReset = () => {
    if (editingStudent) {
      onCancelEdit();
    } else {
      setValues(EMPTY_VALUES);
      setErrors({});
      setTouched({});
    }
  };

  return (
    <section className="card form-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            {editingStudent ? 'Edit Student Details' : 'Student Registration'}
          </h2>
          <p className="card-subtitle">
            {editingStudent
              ? `Updating profile for ${editingStudent.name}`
              : 'Register a new student with validated academic details'}
          </p>
        </div>
        {editingStudent && <span className="editing-badge">Editing</span>}
      </div>

      <form className="stack-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="reg-name">
            Full Name <span className="req">*</span>
          </label>
          <input
            id="reg-name"
            type="text"
            placeholder="e.g. Aarav Sharma"
            className={touched.name && errors.name ? 'input-error' : ''}
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            onBlur={() => handleBlur('name')}
          />
          {touched.name && errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="reg-roll">
              Roll / Student ID <span className="req">*</span>
            </label>
            <input
              id="reg-roll"
              type="text"
              placeholder="e.g. CS-106"
              className={touched.rollNumber && errors.rollNumber ? 'input-error' : ''}
              value={values.rollNumber}
              onChange={(e) => handleChange('rollNumber', e.target.value)}
              onBlur={() => handleBlur('rollNumber')}
            />
            {touched.rollNumber && errors.rollNumber && (
              <span className="field-error">{errors.rollNumber}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-phone">
              Phone (10 digits) <span className="req">*</span>
            </label>
            <input
              id="reg-phone"
              type="tel"
              placeholder="e.g. 9876543210"
              className={touched.phone && errors.phone ? 'input-error' : ''}
              value={values.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              onBlur={() => handleBlur('phone')}
            />
            {touched.phone && errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="reg-email">
            Email Address <span className="req">*</span>
          </label>
          <input
            id="reg-email"
            type="email"
            placeholder="e.g. student@university.edu"
            className={touched.email && errors.email ? 'input-error' : ''}
            value={values.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
          />
          {touched.email && errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="reg-course">
            Course / Department <span className="req">*</span>
          </label>
          <select
            id="reg-course"
            className={`form-select${touched.course && errors.course ? ' input-error' : ''}`}
            value={values.course}
            onChange={(e) => handleChange('course', e.target.value)}
            onBlur={() => handleBlur('course')}
          >
            <option value="">Select course...</option>
            {COURSES.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
          {touched.course && errors.course && <span className="field-error">{errors.course}</span>}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="reg-year">
              Year / Semester <span className="req">*</span>
            </label>
            <select
              id="reg-year"
              className={`form-select${touched.year && errors.year ? ' input-error' : ''}`}
              value={values.year}
              onChange={(e) => handleChange('year', e.target.value)}
              onBlur={() => handleBlur('year')}
            >
              <option value="">Select year...</option>
              {YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            {touched.year && errors.year && <span className="field-error">{errors.year}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="reg-gender">
              Gender <span className="req">*</span>
            </label>
            <select
              id="reg-gender"
              className={`form-select${touched.gender && errors.gender ? ' input-error' : ''}`}
              value={values.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              onBlur={() => handleBlur('gender')}
            >
              <option value="">Select gender...</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            {touched.gender && errors.gender && <span className="field-error">{errors.gender}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingStudent ? 'Update Student' : 'Register Student'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={handleReset}>
            {editingStudent ? 'Cancel Edit' : 'Clear Form'}
          </button>
        </div>
      </form>
    </section>
  );
}
