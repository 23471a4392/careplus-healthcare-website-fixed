import { prisma } from '../db/prisma.js';
import { logAudit } from './audit.middleware.js';

describe('logAudit middleware helper', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('persists serialized audit record via prisma.auditLog.create', async () => {
    const spy = jest.spyOn(prisma.auditLog, 'create').mockResolvedValue({ id: 'aud-1' } as any);

    await logAudit({
      userId: 'u-10',
      action: 'CREATE_LAB_ORDER',
      resource: 'LabOrder',
      resourceId: 'lab-99',
      details: { testType: 'CBC', priority: 'URGENT' },
      ipAddress: '127.0.0.1'
    });

    expect(spy).toHaveBeenCalledWith({
      data: {
        userId: 'u-10',
        action: 'CREATE_LAB_ORDER',
        resource: 'LabOrder',
        resourceId: 'lab-99',
        details: JSON.stringify({ testType: 'CBC', priority: 'URGENT' }),
        ipAddress: '127.0.0.1'
      }
    });
  });

  test('swallows persistence errors without throwing into request lifecycle', async () => {
    jest.spyOn(prisma.auditLog, 'create').mockRejectedValue(new Error('DB locked'));
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(logAudit({ action: 'LOGIN', resource: 'User' })).resolves.toBeUndefined();
    expect(errSpy).toHaveBeenCalled();
  });
});
