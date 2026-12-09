import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Pharmacy Routes Integration Tests', () => {
  let pharmToken = '';

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'pharmacy.priya@careplus.com', password: 'password123' });
    pharmToken = res.body.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('lists pharmacy inventory and prescription queue', async () => {
    const invRes = await request(app).get('/api/pharmacy/inventory');
    expect(invRes.status).toBe(200);
    expect(invRes.body.inventory.length).toBeGreaterThan(0);

    const rxRes = await request(app)
      .get('/api/pharmacy/prescriptions')
      .set('Authorization', `Bearer ${pharmToken}`);
    expect(rxRes.status).toBe(200);
    expect(Array.isArray(rxRes.body.prescriptions)).toBe(true);
  });

  test('returns 404 when dispensing unknown prescription ID', async () => {
    const res = await request(app)
      .post('/api/pharmacy/prescriptions/unknown-rx-999/dispense')
      .set('Authorization', `Bearer ${pharmToken}`);
    expect(res.status).toBe(404);
  });
});
