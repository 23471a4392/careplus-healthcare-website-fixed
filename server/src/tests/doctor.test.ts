import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Doctor Routes Integration Tests', () => {
  let docToken = '';
  let docId = '';

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'doctor.arjun@careplus.com', password: 'password123' });
    docToken = res.body.token;
    docId = res.body.user.doctorId;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('lists doctors and fetches single doctor profile', async () => {
    const listRes = await request(app).get('/api/doctors');
    expect(listRes.status).toBe(200);
    expect(listRes.body.doctors.length).toBeGreaterThan(0);

    const singleRes = await request(app).get(`/api/doctors/${docId}`);
    expect(singleRes.status).toBe(200);
    expect(singleRes.body.doctor.id).toBe(docId);
  });

  test('returns 404 for unknown doctor and 400 when slots query omits date', async () => {
    const missing = await request(app).get('/api/doctors/nonexistent-doc-id');
    expect(missing.status).toBe(404);

    const badSlots = await request(app).get(`/api/doctors/${docId}/slots`);
    expect(badSlots.status).toBe(400);
  });

  test('retrieves doctor assigned patients when authenticated', async () => {
    const res = await request(app)
      .get(`/api/doctors/${docId}/patients`)
      .set('Authorization', `Bearer ${docToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.patients)).toBe(true);
  });
});
