const rules = {
  name: (value) => (value.trim() ? '' : 'Enter your name'),
  email: (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter an email like name@example.com',
  password: (value) => (value ? '' : 'Enter your password'),
  newPassword: (value) => (value.length >= 8 ? '' : 'Use at least 8 characters'),
}

export const validate = (field, value) => rules[field.rule || field.name](value)
