import jwt from 'jsonwebtoken';
import { CONFIG } from '../config.js';
import { prisma } from '../db/prisma.js';
import { authMiddleware } from './auth.middleware.js';

function createMockRes() {
  const res: any = { statusCode: 200, payload: null };
  res.status = jest.fn((code: number) => {
    res.statusCode = code;
    return res;
  });
  res.json = jest.fn((body: any) => {
    res.payload = body;
    return res;
  });
  return res;
}

describe('authMiddleware unit tests', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('rejects requests without Bearer Authorization header with 401', async () => {
    const req: any = { headers: {} };
    const res = createMockRes();
    const next = jest.fn();

    await authMiddleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('rejects invalid JWT signature with 401', async () => {
    const req: any = { headers: { authorization: 'Bearer malformed.jwt.value' } };
    const res = createMockRes();
    const next = jest.fn();

    await authMiddleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('attaches req.user and invokes next() for active verified account', async () => {
    const signed = jwt.sign({ id: 'u-1', email: 'doc@careplus.com', role: 'DOCTOR' }, CONFIG.JWT_SECRET);
    jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
      id: 'u-1',
      email: 'doc@careplus.com',
      roleName: 'DOCTOR',
      firstName: 'Arjun',
      lastName: 'Rao',
      isActive: true,
      patientProfile: null,
      doctorProfile: { id: 'd-1' }
    } as any);

    const req: any = { headers: { authorization: `Bearer ${signed}` } };
    const res = createMockRes();
    const next = jest.fn();

    await authMiddleware(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user).toMatchObject({ id: 'u-1', role: 'DOCTOR', doctorId: 'd-1' });
  });
});
