import { sanitizeString, sanitizeValue } from '../utils/sanitizer.js';

describe('Input Sanitizer Utility Tests', () => {
  test('strips script tags and javascript URIs from strings', () => {
    const dirty = 'Hello <script>alert(1)</script> world javascript:evil()';
    const clean = sanitizeString(dirty);
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('Hello');
  });

  test('removes prototype pollution keys from nested objects', () => {
    const payload = JSON.parse('{"name":"Alice","__proto__":{"polluted":true},"nested":{"constructor":"bad","ok":1}}');
    const clean = sanitizeValue(payload) as any;
    expect(clean.name).toBe('Alice');
    expect(Object.prototype.hasOwnProperty.call(clean, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(clean.nested, 'constructor')).toBe(false);
    expect(clean.nested.ok).toBe(1);
  });
});
