import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Nurse Routes Integration Tests', () => {
  let nurseToken = '';
  let patientToken = '';
  let patientId = '';
  let createdRecordId = '';

  beforeAll(async () => {
    const [nRes, pRes] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'nurse.sarah@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'patient@careplus.com', password: 'password123' })
    ]);
    nurseToken = nRes.body.token;
    patientToken = pRes.body.token;
    patientId = pRes.body.user.patientId;
  });

  afterAll(async () => {
    if (createdRecordId) {
      await prisma.medicalRecord.deleteMany({ where: { id: createdRecordId } });
    }
    await prisma.$disconnect();
  });

  test('blocks PATIENT role from nurse endpoints (403)', async () => {
    const res = await request(app)
      .get('/api/nurse/patients')
      .set('Authorization', `Bearer ${patientToken}`);
    expect(res.status).toBe(403);
  });

  test('allows NURSE to list inpatients and log vitals telemetry', async () => {
    const listRes = await request(app)
      .get('/api/nurse/patients')
      .set('Authorization', `Bearer ${nurseToken}`);
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body.inpatients)).toBe(true);

    const vitalsRes = await request(app)
      .post('/api/nurse/vitals')
      .set('Authorization', `Bearer ${nurseToken}`)
      .send({ patientId, pulse: 76, bp: '122/80', spo2: 99, notes: 'Automated Jest verification' });
    expect(vitalsRes.status).toBe(201);
    createdRecordId = vitalsRes.body.vitals.id;
  });
});
