import { requireRoles } from './rbac.middleware.js';

function createMockRes() {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('requireRoles RBAC middleware', () => {
  test('returns 401 when req.user is missing', () => {
    const guard = requireRoles('DOCTOR');
    const res = createMockRes();
    const next = jest.fn();

    guard({} as any, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('returns 403 when user role is not in allowedRoles', () => {
    const guard = requireRoles('DOCTOR', 'SENIOR_DOCTOR');
    const res = createMockRes();
    const next = jest.fn();

    guard({ user: { id: 'u-2', role: 'PATIENT' } } as any, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test('allows matching role and SUPER_ADMIN override', () => {
    const guard = requireRoles('LAB_TECHNICIAN');
    const res = createMockRes();
    const next = jest.fn();

    guard({ user: { id: 'u-3', role: 'LAB_TECHNICIAN' } } as any, res, next);
    guard({ user: { id: 'u-4', role: 'SUPER_ADMIN' } } as any, res, next);
    expect(next).toHaveBeenCalledTimes(2);
  });
});
