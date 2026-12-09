import { Request, Response } from 'express';
import { securityHeaders } from '../middleware/securityHeaders.middleware.js';

describe('Security Headers Middleware', () => {
  test('applies protective HTTP headers and strips X-Powered-By', () => {
    const headers: Record<string, string> = {};
    const removeHeader = jest.fn();
    const res = {
      setHeader: (k: string, v: string) => {
        headers[k] = v;
      },
      removeHeader
    } as unknown as Response;
    const next = jest.fn();

    securityHeaders({} as Request, res, next);

    expect(removeHeader).toHaveBeenCalledWith('X-Powered-By');
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(next).toHaveBeenCalledTimes(1);
  });
});
