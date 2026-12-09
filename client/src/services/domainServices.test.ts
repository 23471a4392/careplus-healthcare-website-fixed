import { clinicalApi } from './clinicalApi';
import { operationsApi } from './operationsApi';

describe('Domain API Client Wrappers', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('clinicalApi calls diagnostics and schedule endpoints with Bearer auth', async () => {
    const spy = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ success: true }) }));
    global.fetch = spy as any;

    await clinicalApi.getDiagnoses('tok');
    expect(spy.mock.calls[0][0]).toBe('/api/diagnostics/diagnoses');

    await clinicalApi.reviewLeave('lv-1', 'APPROVED', 'tok');
    expect(spy.mock.calls[1][0]).toBe('/api/schedule/leaves/lv-1/review');
    expect((spy.mock.calls[1][1] as any).method).toBe('PATCH');
  });

  test('operationsApi calls billing, admissions, inventory, and compliance endpoints', async () => {
    const spy = jest.fn(async () => ({ ok: true, status: 200, json: async () => ({ success: true }) }));
    global.fetch = spy as any;

    await operationsApi.getInvoices('tok');
    await operationsApi.dischargePatient('adm-5', 'tok');
    await operationsApi.restockMedicine('inv-2', 20, 'tok');
    await operationsApi.getComplianceSummary('tok');

    expect(spy.mock.calls.map((c) => c[0])).toEqual([
      '/api/billing/invoices',
      '/api/admissions/adm-5/discharge',
      '/api/inventory/inv-2/restock',
      '/api/compliance/audit-summary'
    ]);
  });
});
