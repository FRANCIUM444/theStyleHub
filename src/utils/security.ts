const XSS_RE =
  /(<\s*script\b|<\s*\/\s*script\b|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|on(?:load|error|click|mouseover|focus|submit)\s*=)/i;

const SQLI_RE =
  /(\bunion\b[\s\S]*\bselect\b|\bdrop\s+table\b|\bdelete\s+from\b|'\s*or\s*['"]?1['"]?\s*=\s*['"]?1|--\s*$)/i;

export function sanitizeInput(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, '').replace(/[<>]/g, '').trim();
}

export function hasUnsafeInput(value: string): boolean {
  return XSS_RE.test(value) || SQLI_RE.test(value);
}

export function hasRawCardNumber(value: string): boolean {
  const digits = value.replace(/[\s-]/g, '');
  return /\d{13,19}/.test(digits);
}

export function validateEmail(email: string): string | null {
  const cleaned = sanitizeInput(email);
  if (!cleaned) return 'Please enter your email address.';
  if (hasUnsafeInput(cleaned)) return 'Invalid characters detected.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned) || cleaned.length > 120) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (password.length > 72) return 'Password must be under 72 characters.';
  if (!/[A-Z]/.test(password)) return 'Include at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Include at least one lowercase letter.';
  if (!/\d/.test(password)) return 'Include at least one number.';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Include at least one special character.';
  return null;
}

export function validateSafeTextField(value: string, label: string, min = 2, max = 80): string | null {
  const cleaned = sanitizeInput(value);
  if (cleaned.length < min) return `${label} must be at least ${min} characters.`;
  if (cleaned.length > max) return `${label} must be at most ${max} characters.`;
  if (hasUnsafeInput(value)) return `${label} contains disallowed characters.`;
  if (hasRawCardNumber(value)) {
    return 'Never enter raw payment card or CVV numbers into this form.';
  }
  return null;
}
