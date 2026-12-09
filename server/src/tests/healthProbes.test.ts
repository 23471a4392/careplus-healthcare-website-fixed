import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Health Liveness & Readiness Probes', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('liveness probe returns alive status and uptime', async () => {
    const res = await request(app).get('/api/health/live');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('alive');
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });

  test('readiness probe verifies active database connectivity', async () => {
    const res = await request(app).get('/api/health/ready');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ready');
    expect(res.body.database).toBe('connected');
  });
});
