import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('CarePlus Operational Modules Integration Tests', () => {
  let doctorToken = '';
  let seniorToken = '';
  let patientToken = '';
  let pharmToken = '';
  let superAdminToken = '';
  let patientId = '';
  let createdDiagnosisId = '';
  let createdLeaveId = '';

  beforeAll(async () => {
    const [d, s, p, ph, sa] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'doctor.arjun@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'senior.verma@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'patient@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'pharmacy.priya@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'superadmin@careplus.com', password: 'password123' })
    ]);
    doctorToken = d.body.token;
    seniorToken = s.body.token;
    patientToken = p.body.token;
    patientId = p.body.user.patientId;
    pharmToken = ph.body.token;
    superAdminToken = sa.body.token;
  });

  afterAll(async () => {
    if (createdDiagnosisId) await prisma.diagnosis.deleteMany({ where: { id: createdDiagnosisId } });
    if (createdLeaveId) await prisma.doctorLeave.deleteMany({ where: { id: createdLeaveId } });
    await prisma.$disconnect();
  });

  test('1. Diagnostics rejects invalid ICD-10 code and records valid diagnosis', async () => {
    const bad = await request(app)
      .post('/api/diagnostics/diagnoses')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ patientId, icdCode: 'BADCODE', description: 'Check', severity: 'Mild' });
    expect(bad.status).toBe(400);

    const good = await request(app)
      .post('/api/diagnostics/diagnoses')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ patientId, icdCode: 'I10', description: 'Essential hypertension', severity: 'Moderate' });
    expect(good.status).toBe(201);
    createdDiagnosisId = good.body.diagnosis.id;
  });

  test('2. Doctor submits leave and Senior Doctor reviews it', async () => {
    const createLeave = await request(app)
      .post('/api/schedule/leaves')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ startDate: '2026-12-28', endDate: '2026-12-29', reason: 'Medical Conference' });
    expect(createLeave.status).toBe(201);
    createdLeaveId = createLeave.body.leave.id;

    const approveRes = await request(app)
      .patch(`/api/schedule/leaves/${createdLeaveId}/review`)
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({ status: 'APPROVED' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.leave.status).toBe('APPROVED');
  });

  test('3. Pharmacy checks low-stock items and restocks inventory', async () => {
    const seededItem = await prisma.inventory.findFirst({ orderBy: { stock: 'asc' } });
    expect(seededItem).not.toBeNull();
    const originalStock = seededItem!.stock;
    const lowBaseline = Math.max(0, seededItem!.minThreshold - 2);
    await prisma.inventory.update({ where: { id: seededItem!.id }, data: { stock: lowBaseline } });

    try {
      const lowRes = await request(app)
        .get('/api/inventory/low-stock')
        .set('Authorization', `Bearer ${pharmToken}`);
      expect(lowRes.status).toBe(200);
      expect(lowRes.body.lowStock.length).toBeGreaterThan(0);

      const targetItem = lowRes.body.lowStock.find((item: any) => item.id === seededItem!.id) || lowRes.body.lowStock[0];
      const restockRes = await request(app)
        .post(`/api/inventory/${targetItem.id}/restock`)
        .set('Authorization', `Bearer ${pharmToken}`)
        .send({ quantity: 5 });
      expect(restockRes.status).toBe(200);
      expect(restockRes.body.item.stock).toBe(targetItem.stock + 5);
    } finally {
      await prisma.inventory.update({ where: { id: seededItem!.id }, data: { stock: originalStock } });
    }
  });

  test('4. Super Admin retrieves telemetry while Patient is rejected with 403', async () => {
    const denied = await request(app)
      .get('/api/admin/telemetry')
      .set('Authorization', `Bearer ${patientToken}`);
    expect(denied.status).toBe(403);

    const ok = await request(app)
      .get('/api/admin/telemetry')
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(ok.status).toBe(200);
    expect(ok.body.telemetry.hospitals).toBeGreaterThan(0);
    expect(Array.isArray(ok.body.telemetry.roleBreakdown)).toBe(true);
  });
});
