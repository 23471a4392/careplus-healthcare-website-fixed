import { Request, Response } from 'express';
import { createRateLimiter } from '../middleware/rateLimit.middleware.js';

function createMocks(ip = '10.0.0.1') {
  const headers: Record<string, string> = {};
  const res: any = {
    statusCode: 200,
    body: null,
    setHeader: (k: string, v: string) => { headers[k] = v; },
    status: (code: number) => { res.statusCode = code; return res; },
    json: (payload: any) => { res.body = payload; return res; }
  };
  const req = { ip } as Request;
  return { req, res: res as Response & { statusCode: number; body: any }, headers };
}

describe('Sliding-Window Rate Limiter Middleware', () => {
  test('permits requests within limit and blocks excess requests with 429', () => {
    const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 2 });
    const next = jest.fn();

    const first = createMocks('192.168.1.10');
    limiter(first.req, first.res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(first.headers['X-RateLimit-Remaining']).toBe('1');

    const second = createMocks('192.168.1.10');
    limiter(second.req, second.res, next);
    expect(next).toHaveBeenCalledTimes(2);
    expect(second.headers['X-RateLimit-Remaining']).toBe('0');

    const third = createMocks('192.168.1.10');
    limiter(third.req, third.res, next);
    expect(next).toHaveBeenCalledTimes(2);
    expect(third.res.statusCode).toBe(429);
    expect(third.res.body.code).toBe('RATE_LIMITED');
  });

  test('tracks different IP addresses independently', () => {
    const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 1 });
    const next = jest.fn();

    limiter(createMocks('1.1.1.1').req, createMocks('1.1.1.1').res, next);
    limiter(createMocks('2.2.2.2').req, createMocks('2.2.2.2').res, next);
    expect(next).toHaveBeenCalledTimes(2);
  });
});
