import { Router, Response } from 'express';
import { prisma } from '../db/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { requireRoles } from '../middleware/rbac.middleware.js';
import { logAudit } from '../middleware/audit.middleware.js';
import { calculateInvoiceBreakdown, resolveInvoiceStatus } from '../services/billing.service.js';

const router = Router();

// GET /api/billing/invoices
router.get('/invoices', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const whereClause = req.user!.role === 'PATIENT' ? { patientId: req.user!.patientId } : {};
    const invoices = await prisma.invoice.findMany({
      where: whereClause,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
        payments: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      invoices: invoices.map((inv) => {
        const paidAmount = inv.payments.reduce((acc, p) => acc + p.amount, 0);
        return {
          id: inv.id,
          invoiceCode: inv.invoiceCode,
          patientId: inv.patientId,
          patientName: `${inv.patient.user.firstName} ${inv.patient.user.lastName}`,
          amount: inv.amount,
          paidAmount,
          balance: Math.max(0, inv.amount - paidAmount),
          status: inv.status,
          items: JSON.parse(inv.itemsJson || '[]'),
          dueDate: inv.dueDate,
          payments: inv.payments,
          createdAt: inv.createdAt
        };
      })
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/billing/invoices
router.post(
  '/invoices',
  authMiddleware,
  requireRoles('ACCOUNTANT', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'SUPER_ADMIN'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { patientId, items, taxRatePercent = 0, insuranceDeduction = 0, dueDays = 14 } = req.body;
      if (!patientId || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: 'patientId and items array are required.' });
      }

      const breakdown = calculateInvoiceBreakdown(items, Number(taxRatePercent), Number(insuranceDeduction));
      const dueDate = new Date(Date.now() + Number(dueDays) * 86_400_000);
      const invoiceCode = 'INV-' + Math.floor(100000 + Math.random() * 900000);

      const invoice = await prisma.invoice.create({
        data: {
          invoiceCode,
          patientId,
          amount: breakdown.patientPayable,
          status: breakdown.patientPayable === 0 ? 'PAID' : 'PENDING',
          itemsJson: JSON.stringify(items),
          dueDate
        }
      });

      await logAudit({
        userId: req.user!.id,
        action: 'CREATE',
        resource: 'Invoice',
        resourceId: invoice.id,
        details: { invoiceCode, amount: invoice.amount }
      });

      res.status(201).json({ success: true, invoice, breakdown });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// POST /api/billing/invoices/:id/pay
router.post('/invoices/:id/pay', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { amount, paymentMethod = 'UPI', referenceNo } = req.body;
    const payAmount = Number(amount);
    if (!Number.isFinite(payAmount) || payAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Valid positive payment amount is required.' });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: req.params.id },
      include: { payments: true }
    });
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found.' });
    }

    const payment = await prisma.payment.create({
      data: {
        invoiceId: invoice.id,
        amount: payAmount,
        paymentMethod,
        referenceNo: referenceNo || 'TXN-' + Date.now()
      }
    });

    const totalPaid = invoice.payments.reduce((acc, p) => acc + p.amount, 0) + payAmount;
    const nextStatus = resolveInvoiceStatus(invoice.amount, totalPaid);

    const updated = await prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: nextStatus }
    });

    await logAudit({
      userId: req.user!.id,
      action: 'PAYMENT',
      resource: 'Invoice',
      resourceId: invoice.id,
      details: { payAmount, paymentMethod, nextStatus }
    });

    res.status(201).json({ success: true, payment, invoice: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/billing/insurance
router.get('/insurance', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const whereClause = req.user!.role === 'PATIENT' ? { patientId: req.user!.patientId } : {};
    const policies = await prisma.insurance.findMany({
      where: whereClause,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } }
      }
    });
    res.json({ success: true, policies });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/billing/insurance
router.post(
  '/insurance',
  authMiddleware,
  requireRoles('ACCOUNTANT', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'PATIENT'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { patientId, providerName, policyNumber, coverageLimit, validUntil } = req.body;
      const targetPatientId = req.user!.role === 'PATIENT' ? req.user!.patientId : patientId;

      if (!targetPatientId || !providerName || !policyNumber || !coverageLimit) {
        return res.status(400).json({ success: false, message: 'Missing required insurance policy fields.' });
      }

      const policy = await prisma.insurance.create({
        data: {
          patientId: targetPatientId,
          providerName,
          policyNumber,
          coverageLimit: Number(coverageLimit),
          validUntil: validUntil ? new Date(validUntil) : new Date(Date.now() + 365 * 86_400_000),
          status: 'ACTIVE'
        }
      });

      res.status(201).json({ success: true, policy });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

export default router;
