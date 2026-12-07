// Client-side checks mirror the backend rules. They improve usability only;
// the backend validates everything again and is the source of truth.
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLogin({ identifier, password }) {
  const errors = {}
  if (!identifier.trim()) errors.identifier = 'Username or email is required'
  if (!password) errors.password = 'Password is required'
  return errors
}

export function validateSignup({ username, email, password }) {
  const errors = {}

  if (!username.trim()) errors.username = 'Username is required'
  else if (!/^[A-Za-z0-9_]{3,30}$/.test(username.trim()))
    errors.username = 'Use 3-30 letters, numbers or underscores'

  if (!email.trim()) errors.email = 'Email is required'
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Invalid email format'

  if (!password) errors.password = 'Password is required'
  else if (password.length < 8 || password.length > 72)
    errors.password = 'Password must be 8-72 characters'
  else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password))
    errors.password = 'Password needs an uppercase letter, a lowercase letter and a number'

  return errors
}
