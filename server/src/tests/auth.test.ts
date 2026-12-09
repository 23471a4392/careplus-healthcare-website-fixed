import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('CarePlus Authentication & Security Integration Tests', () => {
  const uniqueEmail = `test.patient.${Date.now()}@careplus.com`;
  let registeredToken = '';

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: uniqueEmail } });
    await prisma.$disconnect();
  });

  test('1. Dynamic registration forces PATIENT role even if caller sends SUPER_ADMIN', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: uniqueEmail,
      password: 'UserPass@2026',
      firstName: 'Integration',
      lastName: 'Tester',
      roleName: 'SUPER_ADMIN'
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.role).toBe('PATIENT');
    registeredToken = res.body.token;
  });

  test('2. Duplicate registration returns 400 error', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: uniqueEmail,
      password: 'UserPass@2026',
      firstName: 'Duplicate'
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('3. Rejects weak new password in /api/auth/change-password', async () => {
    const res = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${registeredToken}`)
      .send({ currentPassword: 'UserPass@2026', newPassword: '123' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('4. Changes password when policy satisfied and logs audit entry', async () => {
    const res = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${registeredToken}`)
      .send({ currentPassword: 'UserPass@2026', newPassword: 'RotatedPass@2026' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const auditRes = await request(app)
      .get('/api/auth/audit-history')
      .set('Authorization', `Bearer ${registeredToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.logs.some((l: any) => l.action === 'PASSWORD_CHANGE')).toBe(true);
  });

  test('5. Security headers are attached on API responses', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['x-request-id']).toBeDefined();
  });
});
