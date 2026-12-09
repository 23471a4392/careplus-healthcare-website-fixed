import { Request, Response } from 'express';
import {
  AppError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  errorHandler,
  notFoundHandler
} from '../middleware/error.middleware.js';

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

describe('Centralized Error Middleware Unit Tests', () => {
  const mockReq = { method: 'GET', originalUrl: '/api/missing' } as Request;
  const mockNext = jest.fn();

  test('maps AppError subclasses to exact HTTP status codes', () => {
    const cases: Array<[AppError, number, string]> = [
      [new BadRequestError('Invalid field'), 400, 'BAD_REQUEST'],
      [new UnauthorizedError(), 401, 'UNAUTHORIZED'],
      [new ForbiddenError(), 403, 'FORBIDDEN'],
      [new NotFoundError('Patient'), 404, 'NOT_FOUND'],
      [new ConflictError('Slot booked'), 409, 'CONFLICT']
    ];

    for (const [err, expectedStatus, expectedCode] of cases) {
      const res = createMockRes();
      errorHandler(err, mockReq, res, mockNext);
      expect(res.statusCode).toBe(expectedStatus);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe(expectedCode);
    }
  });

  test('maps Prisma P2002 unique constraint violation to 409 Conflict', () => {
    const res = createMockRes();
    errorHandler({ code: 'P2002', message: 'Unique constraint' }, mockReq, res, mockNext);
    expect(res.statusCode).toBe(409);
    expect(res.body.code).toBe('CONFLICT');
  });

  test('maps Prisma P2025 missing record to 404 Not Found', () => {
    const res = createMockRes();
    errorHandler({ code: 'P2025', message: 'Record missing' }, mockReq, res, mockNext);
    expect(res.statusCode).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  test('notFoundHandler responds with 404 JSON structure', () => {
    const res = createMockRes();
    notFoundHandler(mockReq, res);
    expect(res.statusCode).toBe(404);
    expect(res.body.message).toContain('/api/missing');
  });
});
