import { Request, Response } from 'express';
import { validateBody, validateField } from '../middleware/validate.middleware.js';

function createMockRes() {
  const res: any = {};
  res.statusCode = 200;
  res.body = null;
  res.status = (code: number) => {
    res.statusCode = code;
    return res;
  };
  res.json = (payload: any) => {
    res.body = payload;
    return res;
  };
  return res as Response & { statusCode: number; body: any };
}

describe('Request Validation Middleware Unit Tests', () => {
  test('validates required email, ISO date, and enum fields', () => {
    const middleware = validateBody({
      email: { required: true, type: 'string', isEmail: true },
      date: { required: true, type: 'string', isIsoDate: true },
      consultationType: { required: true, enum: ['In-person', 'Video'] }
    });

    const req = {
      body: {
        email: 'patient@careplus.com',
        date: '2026-12-15',
        consultationType: 'In-person'
      }
    } as Request;
    const res = createMockRes();
    const next = jest.fn();

    middleware(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('returns 400 with field errors for invalid payload', () => {
    const middleware = validateBody({
      email: { required: true, isEmail: true },
      age: { required: true, type: 'number', min: 0, max: 120 }
    });

    const req = {
      body: { email: 'not-an-email', age: 150 }
    } as Request;
    const res = createMockRes();
    const next = jest.fn();

    middleware(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors.length).toBe(2);
  });

  test('validateField enforces minLength and pattern checks', () => {
    expect(validateField('password', 'abc', { required: true, minLength: 6 })).toContain('at least 6');
    expect(validateField('code', 'BAD', { pattern: /^LAB-\d+$/ })).toContain('format is invalid');
    expect(validateField('code', 'LAB-101', { pattern: /^LAB-\d+$/ })).toBeNull();
  });
});
