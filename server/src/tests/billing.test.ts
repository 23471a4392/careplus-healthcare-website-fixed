import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('CarePlus Billing & Insurance Integration Tests', () => {
  let accountantToken = '';
  let patientToken = '';
  let patientId = '';
  let createdInvoiceId = '';

  beforeAll(async () => {
    const [accRes, patRes] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'accounts.robert@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'patient@careplus.com', password: 'password123' })
    ]);
    accountantToken = accRes.body.token;
    patientToken = patRes.body.token;
    patientId = patRes.body.user.patientId;
  });

  afterAll(async () => {
    if (createdInvoiceId) {
      await prisma.payment.deleteMany({ where: { invoiceId: createdInvoiceId } });
      await prisma.invoice.deleteMany({ where: { id: createdInvoiceId } });
    }
    await prisma.$disconnect();
  });

  test('1. Patient cannot directly issue invoices (403 Forbidden)', async () => {
    const res = await request(app)
      .post('/api/billing/invoices')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ patientId, items: [{ description: 'Test', quantity: 1, unitPrice: 100 }] });
    expect(res.status).toBe(403);
  });

  test('2. Accountant creates invoice and records partial then full payment', async () => {
    const createRes = await request(app)
      .post('/api/billing/invoices')
      .set('Authorization', `Bearer ${accountantToken}`)
      .send({
        patientId,
        items: [{ description: 'Echocardiogram Procedure', quantity: 1, unitPrice: 1200 }],
        taxRatePercent: 0
      });
    expect(createRes.status).toBe(201);
    createdInvoiceId = createRes.body.invoice.id;
    expect(createRes.body.invoice.status).toBe('PENDING');

    const partPay = await request(app)
      .post(`/api/billing/invoices/${createdInvoiceId}/pay`)
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ amount: 500, paymentMethod: 'UPI' });
    expect(partPay.status).toBe(201);
    expect(partPay.body.invoice.status).toBe('PARTIAL');

    const fullPay = await request(app)
      .post(`/api/billing/invoices/${createdInvoiceId}/pay`)
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ amount: 700, paymentMethod: 'Credit Card' });
    expect(fullPay.status).toBe(201);
    expect(fullPay.body.invoice.status).toBe('PAID');
  });
});
