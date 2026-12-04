const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROLL_REGEX = /^[A-Za-z0-9\-_]{2,20}$/;

/**
 * Validates student registration form fields.
 * Returns an object mapping field names to error strings.
 */
export function validateStudentForm(values, existingStudents, editingId = '') {
  const errors = {};

  const name = (values.name || '').trim();
  const rollNumber = (values.rollNumber || '').trim();
  const email = (values.email || '').trim();
  const phoneDigits = (values.phone || '').replace(/\D/g, '');
  const course = (values.course || '').trim();
  const year = (values.year || '').trim();
  const gender = (values.gender || '').trim();

  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  } else if (!/^[A-Za-z\s.'’\-]+$/.test(name)) {
    errors.name = 'Name should only contain letters, spaces, or punctuation.';
  }

  if (!rollNumber) {
    errors.rollNumber = 'Roll / Student ID is required.';
  } else if (!ROLL_REGEX.test(rollNumber)) {
    errors.rollNumber = 'Use 2–20 letters, numbers, hyphens, or underscores.';
  } else {
    const duplicateRoll = existingStudents.some(
      (s) => s.rollNumber.toLowerCase() === rollNumber.toLowerCase() && s.id !== editingId
    );
    if (duplicateRoll) {
      errors.rollNumber = `Roll ID "${rollNumber}" is already registered.`;
    }
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address (e.g. name@university.edu).';
  } else {
    const duplicateEmail = existingStudents.some(
      (s) => s.email.toLowerCase() === email.toLowerCase() && s.id !== editingId
    );
    if (duplicateEmail) {
      errors.email = 'This email address is already registered.';
    }
  }

  if (!values.phone || !values.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (phoneDigits.length !== 10) {
    errors.phone = 'Enter a valid 10-digit phone number.';
  }

  if (!course) {
    errors.course = 'Please select a course or department.';
  }

  if (!year) {
    errors.year = 'Please select an academic year / semester.';
  }

  if (!gender) {
    errors.gender = 'Please select a gender option.';
  }

  return errors;
}
