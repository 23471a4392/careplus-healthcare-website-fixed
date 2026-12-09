import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('CarePlus Admissions & Bed Management Integration Tests', () => {
  let receptionToken = '';
  let patientId = '';
  let availableBedId = '';
  let admissionId = '';

  beforeAll(async () => {
    const [recRes, patRes] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'reception.elena@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'patient@careplus.com', password: 'password123' })
    ]);
    receptionToken = recRes.body.token;
    patientId = patRes.body.user.patientId;

    const availBed = await prisma.bed.findFirst({ where: { status: 'AVAILABLE' } });
    availableBedId = availBed!.id;
  });

  afterAll(async () => {
    if (admissionId) {
      await prisma.admission.deleteMany({ where: { id: admissionId } });
    }
    if (availableBedId) {
      await prisma.bed.update({ where: { id: availableBedId }, data: { status: 'AVAILABLE' } });
    }
    await prisma.$disconnect();
  });

  test('1. Admits patient, blocks double-occupancy, and discharges atomically', async () => {
    const admitRes = await request(app)
      .post('/api/admissions')
      .set('Authorization', `Bearer ${receptionToken}`)
      .send({ patientId, bedId: availableBedId, diagnosis: 'Post-op monitoring' });
    expect(admitRes.status).toBe(201);
    admissionId = admitRes.body.admission.id;

    // Second attempt on same bed must return 409 Conflict
    const conflictRes = await request(app)
      .post('/api/admissions')
      .set('Authorization', `Bearer ${receptionToken}`)
      .send({ patientId, bedId: availableBedId, diagnosis: 'Duplicate bed claim' });
    expect(conflictRes.status).toBe(409);

    // Discharge frees the bed
    const dischargeRes = await request(app)
      .patch(`/api/admissions/${admissionId}/discharge`)
      .set('Authorization', `Bearer ${receptionToken}`);
    expect(dischargeRes.status).toBe(200);
    expect(dischargeRes.body.admission.status).toBe('DISCHARGED');

    const bedCheck = await prisma.bed.findUnique({ where: { id: availableBedId } });
    expect(bedCheck?.status).toBe('AVAILABLE');
  });
});
