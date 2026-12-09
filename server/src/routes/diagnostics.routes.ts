import { Router, Response } from 'express';
import { prisma } from '../db/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { requireRoles } from '../middleware/rbac.middleware.js';
import { sendNotification } from '../realtime/socket.js';
import { isValidIcd10Code, isValidRadiologyModality, isValidSeverity } from '../utils/clinicalCoding.js';

const router = Router();

// GET /api/diagnostics/diagnoses
router.get('/diagnoses', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const whereClause: any = {};
    if (req.user!.role === 'PATIENT') whereClause.patientId = req.user!.patientId;
    if (req.user!.role === 'DOCTOR') whereClause.doctorId = req.user!.doctorId;

    const diagnoses = await prisma.diagnosis.findMany({
      where: whereClause,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, diagnoses });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/diagnostics/diagnoses
router.post(
  '/diagnoses',
  authMiddleware,
  requireRoles('DOCTOR', 'SENIOR_DOCTOR'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { patientId, appointmentId, icdCode, description, severity = 'Mild' } = req.body;
      if (!patientId || !description) {
        return res.status(400).json({ success: false, message: 'patientId and description are required.' });
      }
      if (icdCode && !isValidIcd10Code(icdCode)) {
        return res.status(400).json({ success: false, message: 'Invalid ICD-10 code format.' });
      }
      if (!isValidSeverity(severity)) {
        return res.status(400).json({ success: false, message: 'Invalid severity level.' });
      }

      const diagnosis = await prisma.diagnosis.create({
        data: {
          patientId,
          doctorId: req.user!.doctorId!,
          appointmentId: appointmentId || null,
          icdCode: icdCode ? icdCode.toUpperCase() : null,
          description,
          severity
        }
      });

      return res.status(201).json({ success: true, diagnosis });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

// GET /api/diagnostics/radiology
router.get('/radiology', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const whereClause: any = {};
    if (req.user!.role === 'PATIENT') whereClause.patientId = req.user!.patientId;

    const reports = await prisma.radiologyReport.findMany({
      where: whereClause,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, reports });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/diagnostics/radiology
router.post(
  '/radiology',
  authMiddleware,
  requireRoles('DOCTOR', 'SENIOR_DOCTOR', 'LAB_TECHNICIAN'),
  async (req: AuthRequest, res: Response) => {
    try {
      const { patientId, modality, findings, impression, fileUrl } = req.body;
      if (!patientId || !modality || !findings || !impression) {
        return res.status(400).json({ success: false, message: 'patientId, modality, findings, and impression are required.' });
      }
      if (!isValidRadiologyModality(modality)) {
        return res.status(400).json({ success: false, message: 'Unsupported radiology modality.' });
      }

      let doctorId = req.user?.doctorId;
      if (!doctorId) {
        const doc = await prisma.doctor.findFirst();
        doctorId = doc!.id;
      }

      const report = await prisma.radiologyReport.create({
        data: {
          patientId,
          doctorId,
          modality,
          findings,
          impression,
          fileUrl: fileUrl || null
        },
        include: { patient: { include: { user: true } } }
      });

      await sendNotification({
        recipientId: report.patient.user.id,
        senderId: req.user!.id,
        type: 'RADIOLOGY_REPORT_READY',
        title: `${modality} Report Ready`,
        message: `Your ${modality} diagnostic imaging impression has been published.`,
        entityType: 'radiology_report',
        entityId: report.id
      });

      return res.status(201).json({ success: true, report });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

export default router;
