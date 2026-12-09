import { Router, Response } from 'express';
import { prisma } from '../db/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { requireRoles } from '../middleware/rbac.middleware.js';
import { logAudit } from '../middleware/audit.middleware.js';
import { calculateStayDays, canAssignBed, isValidBedStatus } from '../services/admission.service.js';
import { emitGlobal } from '../realtime/socket.js';

const router = Router();

// GET /api/admissions
router.get('/', authMiddleware, async (_req: AuthRequest, res: Response) => {
  try {
    const admissions = await prisma.admission.findMany({
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true, phone: true } } } },
        bed: { include: { room: { include: { department: true } } } }
      },
      orderBy: { admissionDate: 'desc' }
    });

    res.json({
      success: true,
      admissions: admissions.map((a) => ({
        id: a.id,
        patientId: a.patientId,
        patientName: `${a.patient.user.firstName} ${a.patient.user.lastName}`,
        bedId: a.bedId,
        bedNumber: a.bed.bedNumber,
        roomNumber: a.bed.room.roomNumber,
        department: a.bed.room.department.name,
        diagnosis: a.diagnosis,
        status: a.status,
        admissionDate: a.admissionDate,
        dischargeDate: a.dischargeDate,
        stayDays: calculateStayDays(a.admissionDate, a.dischargeDate || new Date())
      }))
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admissions (Transactional Bed Lock)
router.post(
  '/',
  authMiddleware,
  requireRoles('RECEPTIONIST', 'HOSPITAL_ADMIN', 'DOCTOR', 'SENIOR_DOCTOR', 'NURSE'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { patientId, bedId, diagnosis } = req.body;
      if (!patientId || !bedId || !diagnosis) {
        return res.status(400).json({ success: false, message: 'patientId, bedId, and diagnosis are required.' });
      }

      const bed = await prisma.bed.findUnique({ where: { id: bedId } });
      if (!bed) {
        return res.status(404).json({ success: false, message: 'Bed not found.' });
      }
      if (!canAssignBed(bed.status)) {
        return res.status(409).json({ success: false, message: `Bed ${bed.bedNumber} is currently ${bed.status}.` });
      }

      const admission = await prisma.$transaction(async (tx) => {
        await tx.bed.update({ where: { id: bedId }, data: { status: 'OCCUPIED' } });
        return tx.admission.create({
          data: { patientId, bedId, diagnosis, status: 'ACTIVE' }
        });
      });

      await logAudit({
        userId: req.user!.id,
        action: 'ADMIT',
        resource: 'Admission',
        resourceId: admission.id,
        details: { patientId, bedId }
      });

      emitGlobal('bed_status_updated', { bedId, status: 'OCCUPIED' });
      return res.status(201).json({ success: true, admission });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

// PATCH /api/admissions/:id/discharge
router.patch(
  '/:id/discharge',
  authMiddleware,
  requireRoles('RECEPTIONIST', 'HOSPITAL_ADMIN', 'DOCTOR', 'SENIOR_DOCTOR', 'NURSE'),
  async (req: AuthRequest, res: Response) => {
    try {
      const admission = await prisma.admission.findUnique({ where: { id: req.params.id } });
      if (!admission) {
        return res.status(404).json({ success: false, message: 'Admission record not found.' });
      }
      if (admission.status === 'DISCHARGED') {
        return res.status(400).json({ success: false, message: 'Patient is already discharged.' });
      }

      const dischargeDate = new Date();
      const updated = await prisma.$transaction(async (tx) => {
        await tx.bed.update({ where: { id: admission.bedId }, data: { status: 'AVAILABLE' } });
        return tx.admission.update({
          where: { id: admission.id },
          data: { status: 'DISCHARGED', dischargeDate }
        });
      });

      await logAudit({
        userId: req.user!.id,
        action: 'DISCHARGE',
        resource: 'Admission',
        resourceId: updated.id
      });

      emitGlobal('bed_status_updated', { bedId: admission.bedId, status: 'AVAILABLE' });
      return res.json({ success: true, admission: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

// PATCH /api/admissions/beds/:id/status
router.patch(
  '/beds/:id/status',
  authMiddleware,
  requireRoles('RECEPTIONIST', 'HOSPITAL_ADMIN', 'NURSE'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { status } = req.body;
      if (!isValidBedStatus(status)) {
        return res.status(400).json({ success: false, message: 'Invalid bed status.' });
      }
      const bed = await prisma.bed.update({
        where: { id: req.params.id },
        data: { status }
      });
      emitGlobal('bed_status_updated', { bedId: bed.id, status });
      return res.json({ success: true, bed });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

export default router;
