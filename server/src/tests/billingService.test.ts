import { calculateInvoiceBreakdown, resolveInvoiceStatus } from '../services/billing.service.js';

describe('Billing Domain Service Unit Tests', () => {
  test('calculates itemized totals, tax, and insurance deduction accurately', () => {
    const breakdown = calculateInvoiceBreakdown(
      [
        { description: 'Cardiology Consultation', quantity: 1, unitPrice: 800 },
        { description: 'CBC Diagnostic Panel', quantity: 2, unitPrice: 450 }
      ],
      5,
      1000
    );

    expect(breakdown.subtotal).toBe(1700);
    expect(breakdown.taxAmount).toBe(85);
    expect(breakdown.insuranceCovered).toBe(1000);
    expect(breakdown.patientPayable).toBe(785);
  });

  test('throws on empty line items array', () => {
    expect(() => calculateInvoiceBreakdown([])).toThrow('At least one billing line item');
  });

  test('resolves PENDING, PARTIAL, and PAID settlement states', () => {
    expect(resolveInvoiceStatus(1000, 0)).toBe('PENDING');
    expect(resolveInvoiceStatus(1000, 400)).toBe('PARTIAL');
    expect(resolveInvoiceStatus(1000, 1000)).toBe('PAID');
  });
});
