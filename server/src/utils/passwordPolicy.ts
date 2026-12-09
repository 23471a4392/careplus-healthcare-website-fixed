export interface PasswordValidationResult {
  isValid: boolean;
  strength: 'weak' | 'fair' | 'strong';
  errors: string[];
}

const WEAK_LIST = new Set(['password', '12345678', 'qwerty123', 'admin123', 'letmein1']);

export function validatePasswordStrength(password: string): PasswordValidationResult {
  const errors: string[] = [];

  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must include at least one uppercase letter.');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must include at least one lowercase letter.');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must include at least one numeric digit.');
  }
  if (WEAK_LIST.has(password.toLowerCase())) {
    errors.push('Password is too common. Please choose a stronger password.');
  }

  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const strength = errors.length > 0 ? 'weak' : hasSpecial && password.length >= 10 ? 'strong' : 'fair';

  return {
    isValid: errors.length === 0,
    strength,
    errors
  };
}
