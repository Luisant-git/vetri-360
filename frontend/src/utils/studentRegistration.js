export const MOBILE_NUMBER_TYPES = [
  { value: 'STUDENT', label: "Student's Mobile Number" },
  { value: 'PARENT', label: "Parent's Mobile Number" },
  { value: 'GUARDIAN', label: "Guardian's Mobile Number" },
];

export const MOBILE_TYPE_LABELS = {
  STUDENT: "Student's Mobile",
  PARENT: "Parent's Mobile",
  GUARDIAN: "Guardian's Mobile",
};

/**
 * Normalizes an Indian mobile number by stripping whitespace, hyphens,
 * parentheses, and an optional +91 / 91 / leading 0 prefix.
 */
export function normalizeIndianMobile(raw = '') {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

/**
 * Validates that a normalized Indian mobile number is 10 digits starting with 6-9.
 */
export function isValidIndianMobile(raw = '') {
  const normalized = normalizeIndianMobile(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

/**
 * Validates mobile number and mobile number type.
 * Returns { valid, normalized, error }.
 */
export function validateStudentMobile(mobileNumber, mobileNumberType) {
  const raw = String(mobileNumber ?? '').trim();
  if (!raw) {
    return {
      valid: false,
      normalized: '',
      error: 'Mobile number is required.',
    };
  }
  const normalized = normalizeIndianMobile(raw);
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid 10-digit Indian mobile number (starting with 6–9).',
    };
  }
  if (!['STUDENT', 'PARENT', 'GUARDIAN'].includes(mobileNumberType)) {
    return {
      valid: false,
      normalized,
      error: 'Please select whether this is Student, Parent, or Guardian mobile number.',
    };
  }
  return { valid: true, normalized, error: '' };
}

/**
 * Generates a unique Student ID (e.g. STU-0006) across existing student records.
 * Mobile numbers are intentionally NOT used as unique identifiers so siblings can
 * share a parent/guardian mobile number.
 */
export function generateUniqueStudentId(existingStudents = []) {
  const used = new Set();
  let maxNum = 0;

  existingStudents.forEach((s) => {
    const id = s?.studentId;
    if (!id) return;
    used.add(String(id).toUpperCase());
    const match = /^STU-(\d+)$/i.exec(String(id).trim());
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  });

  let next = maxNum + 1;
  let candidate = `STU-${String(next).padStart(4, '0')}`;
  while (used.has(candidate)) {
    next += 1;
    candidate = `STU-${String(next).padStart(4, '0')}`;
  }
  return candidate;
}
