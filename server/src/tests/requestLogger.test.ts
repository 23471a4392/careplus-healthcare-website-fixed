import { Response } from 'express';
import { requestLogger, CorrelatedRequest } from '../middleware/requestLogger.middleware.js';

describe('Request Logger & Correlation ID Middleware', () => {
  test('generates X-Request-Id when missing and preserves incoming header when present', () => {
    const headers1: Record<string, string> = {};
    const req1 = { headers: {}, method: 'GET', originalUrl: '/api/health' } as unknown as CorrelatedRequest;
    const res1 = {
      setHeader: (k: string, v: string) => { headers1[k] = v; },
      on: jest.fn()
    } as unknown as Response;
    const next = jest.fn();

    requestLogger(req1, res1, next);
    expect(req1.requestId).toBeTruthy();
    expect(headers1['X-Request-Id']).toBe(req1.requestId);
    expect(next).toHaveBeenCalledTimes(1);

    const headers2: Record<string, string> = {};
    const req2 = { headers: { 'x-request-id': 'trace-abc-123' }, method: 'POST', originalUrl: '/api/auth/login' } as unknown as CorrelatedRequest;
    const res2 = {
      setHeader: (k: string, v: string) => { headers2[k] = v; },
      on: jest.fn()
    } as unknown as Response;

    requestLogger(req2, res2, next);
    expect(req2.requestId).toBe('trace-abc-123');
    expect(headers2['X-Request-Id']).toBe('trace-abc-123');
  });
});
