import { operationsApi } from './operationsApi';

describe('operationsApi service wrapper', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('targets billing, admissions, inventory, messaging, and admin routes cleanly', async () => {
    const requests: Array<{ url: string; method: string }> = [];
    global.fetch = jest.fn(async (url: any, init: any) => {
      requests.push({ url: String(url), method: init.method });
      return { ok: true, status: 200, json: async () => ({ success: true }) };
    }) as any;

    await operationsApi.getInvoices('ops-tok');
    await operationsApi.payInvoice('inv-1', { amount: 250, paymentMethod: 'CARD' }, 'ops-tok');
    await operationsApi.dischargePatient('adm-1', 'ops-tok');
    await operationsApi.restockMedicine('med-1', 50, 'ops-tok');
    await operationsApi.sendMessage('usr-2', 'Patient shifted to Ward B', 'ops-tok');
    await operationsApi.getComplianceSummary('ops-tok');

    expect(requests.map((r) => r.method)).toEqual(['GET', 'POST', 'PATCH', 'POST', 'POST', 'GET']);
    expect(requests[1].url).toContain('/api/billing/invoices/inv-1/pay');
    expect(requests[2].url).toContain('/api/admissions/adm-1/discharge');
    expect(requests[5].url).toContain('/api/compliance/audit-summary');
  });
});
