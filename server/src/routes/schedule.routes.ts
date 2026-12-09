import { Router, Response } from 'express';
import { prisma } from '../db/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { requireRoles } from '../middleware/rbac.middleware.js';

const router = Router();

// GET /api/schedule/availability/:doctorId
router.get('/availability/:doctorId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const availabilities = await prisma.doctorAvailability.findMany({
      where: { doctorId: req.params.doctorId },
      orderBy: { dayOfWeek: 'asc' }
    });
    res.json({ success: true, availabilities });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/schedule/availability
router.put(
  '/availability',
  authMiddleware,
  requireRoles('DOCTOR', 'SENIOR_DOCTOR'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { dayOfWeek, startTime, endTime, slotDurationMinutes = 30, isAvailable = true } = req.body;
      const day = Number(dayOfWeek);
      if (!Number.isInteger(day) || day < 0 || day > 6 || !startTime || !endTime) {
        return res.status(400).json({ success: false, message: 'Valid dayOfWeek (0-6), startTime, and endTime are required.' });
      }

      const availability = await prisma.doctorAvailability.upsert({
        where: { doctorId_dayOfWeek: { doctorId: req.user!.doctorId!, dayOfWeek: day } },
        update: { startTime, endTime, slotDurationMinutes: Number(slotDurationMinutes), isAvailable: Boolean(isAvailable) },
        create: {
          doctorId: req.user!.doctorId!,
          dayOfWeek: day,
          startTime,
          endTime,
          slotDurationMinutes: Number(slotDurationMinutes),
          isAvailable: Boolean(isAvailable)
        }
      });

      return res.json({ success: true, availability });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

// GET /api/schedule/leaves
router.get('/leaves', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const whereClause = req.user!.role === 'DOCTOR' ? { doctorId: req.user!.doctorId } : {};
    const leaves = await prisma.doctorLeave.findMany({
      where: whereClause,
      include: { doctor: { include: { user: { select: { firstName: true, lastName: true } } } } },
      orderBy: { startDate: 'desc' }
    });
    res.json({ success: true, leaves });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/schedule/leaves
router.post(
  '/leaves',
  authMiddleware,
  requireRoles('DOCTOR', 'SENIOR_DOCTOR'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { startDate, endDate, reason } = req.body;
      if (!startDate || !endDate || !reason) {
        return res.status(400).json({ success: false, message: 'startDate, endDate, and reason are required.' });
      }
      const leave = await prisma.doctorLeave.create({
        data: {
          doctorId: req.user!.doctorId!,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          reason,
          status: 'PENDING'
        }
      });
      return res.status(201).json({ success: true, leave });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

// PATCH /api/schedule/leaves/:id/review
router.patch(
  '/leaves/:id/review',
  authMiddleware,
  requireRoles('SENIOR_DOCTOR', 'HOSPITAL_ADMIN', 'SUPER_ADMIN'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { status } = req.body;
      if (!['APPROVED', 'REJECTED'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Status must be APPROVED or REJECTED.' });
      }
      const leave = await prisma.doctorLeave.update({
        where: { id: req.params.id },
        data: { status }
      });
      return res.json({ success: true, leave });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

export default router;
