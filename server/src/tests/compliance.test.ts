import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('CarePlus Compliance, Hospital & Lab Catalog Integration Tests', () => {
  let patientToken = '';
  let seniorToken = '';

  beforeAll(async () => {
    const [resPatient, resSenior] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'patient@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'senior.verma@careplus.com', password: 'password123' })
    ]);
    patientToken = resPatient.body.token;
    seniorToken = resSenior.body.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('1. Compliance endpoint rejects unauthenticated callers with 401', async () => {
    const res = await request(app).get('/api/compliance/audit-summary');
    expect(res.status).toBe(401);
  });

  test('2. Compliance endpoint enforces RBAC and rejects PATIENT role with 403', async () => {
    const res = await request(app)
      .get('/api/compliance/audit-summary')
      .set('Authorization', `Bearer ${patientToken}`);
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('3. Compliance endpoint returns full clinical audit summary for SENIOR_DOCTOR', async () => {
    const res = await request(app)
      .get('/api/compliance/audit-summary')
      .set('Authorization', `Bearer ${seniorToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.report.governanceStatus).toBe('100% COMPLIANT');
    expect(res.body.report.clinicalMetrics.registeredUsers).toBeGreaterThan(0);
    expect(res.body.report.clinicalMetrics.verifiedSpecialists).toBeGreaterThan(0);
  });

  test('4. Hospital overview returns bed and clinical census stats', async () => {
    const res = await request(app).get('/api/hospital/overview');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.stats.totalBeds).toBe('number');
    expect(typeof res.body.stats.availableBeds).toBe('number');
  });

  test('5. Hospital beds list returns flattened room and department metadata', async () => {
    const res = await request(app).get('/api/hospital/beds');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.beds)).toBe(true);
    if (res.body.beds.length > 0) {
      expect(res.body.beds[0]).toHaveProperty('bedNumber');
      expect(res.body.beds[0]).toHaveProperty('roomNumber');
      expect(res.body.beds[0]).toHaveProperty('department');
    }
  });

  test('6. Lab catalog lists available diagnostic panels', async () => {
    const res = await request(app).get('/api/labs/catalog');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.tests.length).toBeGreaterThan(0);
  });
});
