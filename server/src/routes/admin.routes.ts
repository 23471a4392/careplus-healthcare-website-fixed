import { Router, Response } from 'express';
import { prisma } from '../db/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { requireRoles } from '../middleware/rbac.middleware.js';
import { logAudit } from '../middleware/audit.middleware.js';

const router = Router();

// GET /api/admin/telemetry
router.get(
  '/telemetry',
  authMiddleware,
  requireRoles('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  async (_req: AuthRequest, res: Response) => {
    try {
      const [usersByRole, hospitals, departments, activeAdmissions, pendingInvoices] = await Promise.all([
        prisma.user.groupBy({ by: ['roleName'], _count: { id: true } }),
        prisma.hospital.count(),
        prisma.department.count(),
        prisma.admission.count({ where: { status: 'ACTIVE' } }),
        prisma.invoice.count({ where: { status: { in: ['PENDING', 'PARTIAL'] } } })
      ]);

      res.json({
        success: true,
        telemetry: {
          hospitals,
          departments,
          activeAdmissions,
          pendingInvoices,
          uptimeSeconds: Math.round(process.uptime()),
          memoryRssMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
          roleBreakdown: usersByRole.map((r) => ({ role: r.roleName, count: r._count.id }))
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// GET /api/admin/users
router.get(
  '/users',
  authMiddleware,
  requireRoles('SUPER_ADMIN', 'HOSPITAL_ADMIN'),
  async (_req: AuthRequest, res: Response) => {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          roleName: true,
          isActive: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' }
      });
      res.json({ success: true, users });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// PATCH /api/admin/users/:id/status
router.patch(
  '/users/:id/status',
  authMiddleware,
  requireRoles('SUPER_ADMIN'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { isActive } = req.body;
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({ success: false, message: 'Boolean isActive flag is required.' });
      }
      const user = await prisma.user.update({
        where: { id: req.params.id },
        data: { isActive },
        select: { id: true, email: true, roleName: true, isActive: true }
      });

      await logAudit({
        userId: req.user!.id,
        action: 'USER_STATUS_CHANGE',
        resource: 'User',
        resourceId: user.id,
        details: { isActive }
      });

      return res.json({ success: true, user });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

export default router;
