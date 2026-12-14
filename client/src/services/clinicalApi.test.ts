import { clinicalApi } from './clinicalApi';

describe('clinicalApi service wrapper', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('routes diagnostic and radiology calls with auth header', async () => {
    const calls: Array<{ url: string; method: string; auth?: string }> = [];
    global.fetch = jest.fn(async (url: any, init: any) => {
      calls.push({ url: String(url), method: init.method, auth: init.headers?.Authorization });
      return { ok: true, status: 200, json: async () => ({ success: true, data: [] }) };
    }) as any;

    await clinicalApi.getDiagnoses('clin-tok');
    await clinicalApi.createDiagnosis({ patientId: 'p1', description: 'Migraine', severity: 'MODERATE' }, 'clin-tok');
    await clinicalApi.getRadiologyReports('clin-tok');
    await clinicalApi.reviewLeave('leave-1', 'APPROVED', 'clin-tok');

    expect(calls).toHaveLength(4);
    expect(calls[0].url).toContain('/api/diagnostics/diagnoses');
    expect(calls[1].method).toBe('POST');
    expect(calls[2].url).toContain('/api/diagnostics/radiology');
    expect(calls[3]).toMatchObject({ method: 'PATCH', auth: 'Bearer clin-tok' });
  });
});
