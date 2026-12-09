import { validatePasswordStrength } from '../utils/passwordPolicy.js';

describe('Password Policy Validator', () => {
  test('rejects short or weak passwords', () => {
    const res = validatePasswordStrength('abc');
    expect(res.isValid).toBe(false);
    expect(res.strength).toBe('weak');
    expect(res.errors.length).toBeGreaterThan(1);
  });

  test('accepts strong alphanumeric + symbol password', () => {
    const res = validatePasswordStrength('CarePlus@2026');
    expect(res.isValid).toBe(true);
    expect(res.strength).toBe('strong');
    expect(res.errors.length).toBe(0);
  });
});
