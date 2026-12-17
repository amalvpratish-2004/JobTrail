export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePassword(password) {
  const errors = {};
  if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  else if (!/[A-Za-z]/.test(password)) errors.password = 'Password must contain a letter.';
  else if (!/\d/.test(password)) errors.password = 'Password must contain a number.';
  else if (new TextEncoder().encode(password).length > 72) {
    errors.password = 'Password must be no more than 72 bytes when encoded as UTF-8.';
  }
  return errors;
}

export function extractServerErrors(error) {
  const response = error.response?.data;
  const fields = {};
  for (const item of response?.errors || []) {
    if (item.field) fields[item.field] = item.message;
  }
  return { fields, message: response?.message || 'Something went wrong. Please try again.' };
}
