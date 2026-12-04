const ALLOWED_STATUSES = ['Active', 'On Leave', 'Graduated', 'Probation'];
const ALLOWED_DEPARTMENTS = [
  'Computer Science',
  'Data Science',
  'Electronics',
  'Mechanical',
  'Civil',
  'Business Analytics',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Validates and normalizes incoming student create/update payloads.
 */
function validateStudentPayload(payload, { isUpdate = false } = {}) {
  const errors = {};
  const data = {};

  if (!payload || typeof payload !== 'object') {
    return { valid: false, errors: { _form: 'Request body must be a JSON object.' }, data: null };
  }

  const rollNumber = cleanString(payload.roll_number).toUpperCase();
  if (!isUpdate || payload.roll_number !== undefined) {
    if (!rollNumber) {
      errors.roll_number = 'Roll number is required.';
    } else if (!/^[A-Z0-9-]{3,32}$/.test(rollNumber)) {
      errors.roll_number = 'Roll number must be 3–32 alphanumeric characters (hyphens allowed).';
    } else {
      data.roll_number = rollNumber;
    }
  }

  const firstName = cleanString(payload.first_name);
  if (!isUpdate || payload.first_name !== undefined) {
    if (!firstName || firstName.length < 2 || firstName.length > 80) {
      errors.first_name = 'First name must be between 2 and 80 characters.';
    } else {
      data.first_name = firstName;
    }
  }

  const lastName = cleanString(payload.last_name);
  if (!isUpdate || payload.last_name !== undefined) {
    if (!lastName || lastName.length < 1 || lastName.length > 80) {
      errors.last_name = 'Last name must be between 1 and 80 characters.';
    } else {
      data.last_name = lastName;
    }
  }

  const email = cleanString(payload.email).toLowerCase();
  if (!isUpdate || payload.email !== undefined) {
    if (!email || !EMAIL_REGEX.test(email) || email.length > 160) {
      errors.email = 'Please enter a valid email address.';
    } else {
      data.email = email;
    }
  }

  if (!isUpdate || payload.phone !== undefined) {
    const phone = cleanString(payload.phone);
    if (phone && !/^[+\d\s()-]{7,24}$/.test(phone)) {
      errors.phone = 'Phone number must be 7–24 digits/symbols.';
    } else {
      data.phone = phone || null;
    }
  }

  const department = cleanString(payload.department);
  if (!isUpdate || payload.department !== undefined) {
    if (!department || department.length > 100) {
      errors.department = 'Department is required.';
    } else {
      data.department = department;
    }
  }

  if (!isUpdate || payload.year_of_study !== undefined) {
    const yearNum = Number(payload.year_of_study);
    if (!Number.isInteger(yearNum) || yearNum < 1 || yearNum > 6) {
      errors.year_of_study = 'Year of study must be an integer between 1 and 6.';
    } else {
      data.year_of_study = yearNum;
    }
  }

  if (!isUpdate || payload.gpa !== undefined) {
    const gpaNum = Number(payload.gpa);
    if (Number.isNaN(gpaNum) || gpaNum < 0 || gpaNum > 10) {
      errors.gpa = 'CGPA / GPA must be a number between 0.00 and 10.00.';
    } else {
      data.gpa = Math.round(gpaNum * 100) / 100;
    }
  }

  if (!isUpdate || payload.status !== undefined) {
    const status = cleanString(payload.status) || 'Active';
    if (!ALLOWED_STATUSES.includes(status)) {
      errors.status = `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`;
    } else {
      data.status = status;
    }
  }

  if (!isUpdate || payload.enrollment_date !== undefined) {
    const enrollmentDate = cleanString(payload.enrollment_date);
    if (!enrollmentDate || !DATE_REGEX.test(enrollmentDate)) {
      errors.enrollment_date = 'Enrollment date must be in YYYY-MM-DD format.';
    } else {
      data.enrollment_date = enrollmentDate;
    }
  }

  if (!isUpdate || payload.address !== undefined) {
    const address = cleanString(payload.address);
    if (address.length > 255) {
      errors.address = 'Address must be 255 characters or fewer.';
    } else {
      data.address = address || null;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

module.exports = {
  ALLOWED_STATUSES,
  ALLOWED_DEPARTMENTS,
  validateStudentPayload,
};
