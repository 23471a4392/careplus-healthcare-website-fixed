import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Notifications & Preferences API Integration Tests', () => {
  let patientToken = '';

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'patient@careplus.com', password: 'password123' });
    patientToken = res.body.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('retrieves and updates notification preferences cleanly', async () => {
    const getRes = await request(app)
      .get('/api/notifications/preferences')
      .set('Authorization', `Bearer ${patientToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.success).toBe(true);
    expect(typeof getRes.body.preferences.emailAlerts).toBe('boolean');

    const putRes = await request(app)
      .put('/api/notifications/preferences')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ emailAlerts: false, medicationAlerts: true });
    expect(putRes.status).toBe(200);
    expect(putRes.body.preferences.emailAlerts).toBe(false);
    expect(putRes.body.preferences.medicationAlerts).toBe(true);
  });
});
