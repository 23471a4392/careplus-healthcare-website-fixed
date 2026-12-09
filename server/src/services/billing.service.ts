export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceBreakdown {
  subtotal: number;
  taxAmount: number;
  insuranceCovered: number;
  patientPayable: number;
}

export function calculateInvoiceBreakdown(
  items: InvoiceLineItem[],
  taxRatePercent = 0,
  insuranceCoverageLimit = 0
): InvoiceBreakdown {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('At least one billing line item is required.');
  }

  const subtotal = items.reduce((sum, item) => {
    const qty = Math.max(1, Math.floor(item.quantity));
    const price = Math.max(0, Number(item.unitPrice) || 0);
    return sum + qty * price;
  }, 0);

  const taxAmount = Number(((subtotal * Math.max(0, taxRatePercent)) / 100).toFixed(2));
  const gross = Number((subtotal + taxAmount).toFixed(2));
  const insuranceCovered = Number(Math.min(gross, Math.max(0, insuranceCoverageLimit)).toFixed(2));
  const patientPayable = Number(Math.max(0, gross - insuranceCovered).toFixed(2));

  return { subtotal, taxAmount, insuranceCovered, patientPayable };
}

export function resolveInvoiceStatus(totalAmount: number, totalPaid: number): 'PENDING' | 'PARTIAL' | 'PAID' {
  if (totalPaid >= totalAmount && totalAmount > 0) return 'PAID';
  if (totalPaid > 0) return 'PARTIAL';
  return 'PENDING';
}
