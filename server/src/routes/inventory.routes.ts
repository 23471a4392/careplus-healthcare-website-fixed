import { Router, Response } from 'express';
import { prisma } from '../db/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { requireRoles } from '../middleware/rbac.middleware.js';
import { logAudit } from '../middleware/audit.middleware.js';
import { emitToRole } from '../realtime/socket.js';

const router = Router();

// GET /api/inventory/low-stock
router.get('/low-stock', authMiddleware, async (_req: AuthRequest, res: Response) => {
  try {
    const items = await prisma.inventory.findMany({ orderBy: { stock: 'asc' } });
    const lowStock = items.filter((item) => item.stock <= item.minThreshold);
    res.json({ success: true, lowStock, count: lowStock.length });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/inventory/:id/restock
router.post(
  '/:id/restock',
  authMiddleware,
  requireRoles('PHARMACIST', 'HOSPITAL_ADMIN', 'SUPER_ADMIN'),
  async (req: AuthRequest, res: Response) => {
    try {
      const quantity = Number(req.body.quantity);
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ success: false, message: 'Positive integer restock quantity is required.' });
      }

      const item = await prisma.inventory.update({
        where: { id: req.params.id },
        data: { stock: { increment: quantity } }
      });

      await logAudit({
        userId: req.user!.id,
        action: 'RESTOCK',
        resource: 'Inventory',
        resourceId: item.id,
        details: { medicineName: item.medicineName, addedQuantity: quantity, newStock: item.stock }
      });

      emitToRole('PHARMACIST', 'inventory_updated', { id: item.id, medicineName: item.medicineName, stock: item.stock });
      return res.json({ success: true, item });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

// GET /api/inventory/suppliers
router.get('/suppliers', authMiddleware, async (_req: AuthRequest, res: Response) => {
  try {
    const suppliers = await prisma.supplier.findMany({ include: { inventory: true } });
    res.json({ success: true, suppliers });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/inventory/suppliers
router.post(
  '/suppliers',
  authMiddleware,
  requireRoles('PHARMACIST', 'HOSPITAL_ADMIN', 'SUPER_ADMIN'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { name, contactName, phone, email } = req.body;
      if (!name || !contactName || !phone || !email) {
        return res.status(400).json({ success: false, message: 'All supplier contact fields are required.' });
      }
      const supplier = await prisma.supplier.create({
        data: { name, contactName, phone, email }
      });
      return res.status(201).json({ success: true, supplier });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

export default router;
