import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Diagnostic Lab Complete Lifecycle Integration Tests', () => {
  let docToken = '';
  let labToken = '';
  let patientId = '';
  let createdOrderId = '';

  beforeAll(async () => {
    const [d, l, p] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'doctor.arjun@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'lab.david@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'patient@careplus.com', password: 'password123' })
    ]);
    docToken = d.body.token;
    labToken = l.body.token;
    patientId = p.body.user.patientId;
  });

  afterAll(async () => {
    if (createdOrderId) {
      await prisma.labResult.deleteMany({ where: { id: createdOrderId } });
    }
    await prisma.$disconnect();
  });

  test('executes full diagnostic specimen lifecycle from PENDING to COMPLETED', async () => {
    const orderRes = await request(app)
      .post('/api/labs/orders')
      .set('Authorization', `Bearer ${docToken}`)
      .send({ testId: 'CBC-01', patientId, sampleMode: 'Hospital Walk-in' });

    expect(orderRes.status).toBe(201);
    createdOrderId = orderRes.body.order.id;
    expect(orderRes.body.order.status).toBe('PENDING');

    for (const status of ['ACCEPTED', 'SAMPLE_COLLECTED', 'PROCESSING', 'RESULT_READY', 'COMPLETED']) {
      const patchRes = await request(app)
        .patch(`/api/labs/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${labToken}`)
        .send({
          status,
          resultSummary: status === 'COMPLETED' ? 'Hemoglobin 14.5 g/dL, WBC normal.' : undefined
        });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.order.status).toBe(status);
    }
  });
});
