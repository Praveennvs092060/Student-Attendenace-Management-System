const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROLL_REGEX = /^[A-Za-z0-9\-_]{2,30}$/;

/**
 * Validates and normalizes a student payload for create/update requests.
 * Accepts both snake_case (`roll_number`) and camelCase (`rollNumber`).
 */
export function validateStudentPayload(body = {}) {
  const errors = {};

  const name = String(body.name ?? '').trim();
  const rollNumber = String(body.roll_number ?? body.rollNumber ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const phoneDigits = String(body.phone ?? '').replace(/\D/g, '');
  const course = String(body.course ?? '').trim();
  const year = String(body.year ?? '').trim();
  const gender = String(body.gender ?? '').trim();

  if (!name || name.length < 2) {
    errors.name = 'Full name is required and must be at least 2 characters.';
  }

  if (!rollNumber || !ROLL_REGEX.test(rollNumber)) {
    errors.roll_number = 'Roll number is required (2–30 alphanumeric, hyphen, or underscore characters).';
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'A valid email address is required.';
  }

  if (phoneDigits.length !== 10) {
    errors.phone = 'A valid 10-digit phone number is required.';
  }

  if (!course) {
    errors.course = 'Course / department is required.';
  }

  if (!year) {
    errors.year = 'Academic year / semester is required.';
  }

  if (!gender) {
    errors.gender = 'Gender is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      name,
      roll_number: rollNumber,
      email,
      phone: phoneDigits,
      course,
      year,
      gender,
    },
  };
}
