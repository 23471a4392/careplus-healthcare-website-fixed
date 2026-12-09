import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Clinical Records, Prescriptions & Treatment Plan Integration Tests', () => {
  let patientToken = '';
  let docToken = '';
  let seniorToken = '';
  let patientId = '';
  let createdPlanId = '';
  let createdRxId = '';

  beforeAll(async () => {
    const [p, d, s] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'patient@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'doctor.arjun@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'senior.verma@careplus.com', password: 'password123' })
    ]);
    patientToken = p.body.token;
    patientId = p.body.user.patientId;
    docToken = d.body.token;
    seniorToken = s.body.token;
  });

  afterAll(async () => {
    if (createdPlanId) await prisma.treatmentPlan.deleteMany({ where: { id: createdPlanId } });
    if (createdRxId) {
      await prisma.medication.deleteMany({ where: { prescriptionId: createdRxId } });
      await prisma.prescription.deleteMany({ where: { id: createdRxId } });
    }
    await prisma.$disconnect();
  });

  test('creates and deletes patient medical record cleanly', async () => {
    const createRes = await request(app)
      .post('/api/clinical/records')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ title: 'Jest Test Echocardiogram', category: 'Cardiology', summary: 'Normal sinus rhythm' });
    expect(createRes.status).toBe(201);

    const delRes = await request(app)
      .delete(`/api/clinical/records/${createRes.body.record.id}`)
      .set('Authorization', `Bearer ${patientToken}`);
    expect(delRes.status).toBe(200);
  });

  test('doctor creates prescription and treatment plan approved by senior doctor', async () => {
    const rxRes = await request(app)
      .post('/api/clinical/prescriptions')
      .set('Authorization', `Bearer ${docToken}`)
      .send({
        patientId,
        instructions: 'Take after meals',
        medications: [{ name: 'Atorvastatin', dosage: '10mg', schedule: 'Nightly', durationDays: 14 }]
      });
    expect(rxRes.status).toBe(201);
    createdRxId = rxRes.body.prescription.id;

    const planRes = await request(app)
      .post('/api/clinical/treatment-plans')
      .set('Authorization', `Bearer ${docToken}`)
      .send({
        patientId,
        title: 'Hypertension Care Protocol',
        description: 'Lifestyle + low-dose ACE inhibitor',
        requestSeniorReview: true
      });
    expect(planRes.status).toBe(201);
    expect(planRes.body.plan.status).toBe('PENDING_APPROVAL');
    createdPlanId = planRes.body.plan.id;

    const reviewRes = await request(app)
      .patch(`/api/clinical/treatment-plans/${createdPlanId}/review`)
      .set('Authorization', `Bearer ${seniorToken}`)
      .send({ decision: 'APPROVED', notes: 'Clinically sound protocol' });
    expect(reviewRes.status).toBe(200);
    expect(reviewRes.body.plan.status).toBe('APPROVED');
  });
});
