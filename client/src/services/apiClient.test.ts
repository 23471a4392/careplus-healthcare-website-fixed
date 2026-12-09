import { ApiClientError, apiClient } from './apiClient';

describe('apiClient HTTP service unit tests', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('attaches Bearer token and parses JSON response on 200 OK', async () => {
    global.fetch = jest.fn(async (_url, init: any) => ({
      ok: true,
      status: 200,
      json: async () => ({ success: true, headerAuth: init.headers.Authorization })
    })) as any;

    const res = await apiClient.get('/api/health', 'jwt-token-123');
    expect(res.success).toBe(true);
    expect(res.headerAuth).toBe('Bearer jwt-token-123');
  });

  test('throws structured ApiClientError on non-OK HTTP status', async () => {
    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 403,
      json: async () => ({ success: false, code: 'FORBIDDEN', message: 'Access denied' })
    })) as any;

    await expect(apiClient.get('/api/admin/telemetry', 'token')).rejects.toThrow(ApiClientError);
    await expect(apiClient.get('/api/admin/telemetry', 'token')).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
      message: 'Access denied'
    });
  });
});
