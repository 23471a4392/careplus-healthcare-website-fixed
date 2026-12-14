import request from 'supertest';
import { app } from './app.js';

describe('OpenAPI documentation endpoints', () => {
  test('GET /api/docs returns OpenAPI metadata summary', async () => {
    const res = await request(app).get('/api/docs');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.specUrl).toBe('/api/openapi.yaml');
    expect(Array.isArray(res.body.modules)).toBe(true);
    expect(res.body.modules.length).toBeGreaterThanOrEqual(17);
  });

  test('GET /api/openapi.yaml serves YAML OpenAPI specification', async () => {
    const res = await request(app).get('/api/openapi.yaml');
    expect(res.status).toBe(200);
    expect(res.text).toContain('openapi: 3.0.3');
    expect(res.text).toContain('CarePlus Healthcare Management API');
  });
});
