import { CONFIG } from './config.js';

describe('server CONFIG environment defaults', () => {
  test('exposes numeric PORT and valid CORS origin list', () => {
    expect(typeof CONFIG.PORT).toBe('number');
    expect(Number.isFinite(CONFIG.PORT)).toBe(true);
    expect(Array.isArray(CONFIG.CORS_ORIGIN)).toBe(true);
    expect(CONFIG.CORS_ORIGIN.length).toBeGreaterThan(0);
    expect(typeof CONFIG.JWT_EXPIRES_IN).toBe('string');
    expect(['development', 'test', 'production']).toContain(CONFIG.NODE_ENV);
  });
});
