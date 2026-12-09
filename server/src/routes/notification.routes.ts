import { Router, Response } from 'express';
import { prisma } from '../db/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';

const router = Router();

// GET /api/notifications
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { recipientId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 30
    });

    const unreadCount = await prisma.notification.count({
      where: { recipientId: req.user!.id, isRead: false }
    });

    res.json({ success: true, notifications, unreadCount });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true }
    });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/notifications/mark-all-read
router.patch('/mark-all-read', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: { recipientId: req.user!.id },
      data: { isRead: true }
    });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/notifications
router.delete('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.deleteMany({
      where: { recipientId: req.user!.id }
    });
    res.json({ success: true, message: 'Notifications cleared' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/notifications/preferences
router.get('/preferences', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    let prefs = await prisma.notificationPreference.findUnique({
      where: { userId: req.user!.id }
    });
    if (!prefs) {
      prefs = await prisma.notificationPreference.create({
        data: { userId: req.user!.id }
      });
    }
    return res.json({ success: true, preferences: prefs });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/notifications/preferences
router.put('/preferences', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { emailAlerts, appointmentReminders, medicationAlerts, emergencyBroadcasts } = req.body;
    const data: Record<string, boolean> = {};
    if (typeof emailAlerts === 'boolean') data.emailAlerts = emailAlerts;
    if (typeof appointmentReminders === 'boolean') data.appointmentReminders = appointmentReminders;
    if (typeof medicationAlerts === 'boolean') data.medicationAlerts = medicationAlerts;
    if (typeof emergencyBroadcasts === 'boolean') data.emergencyBroadcasts = emergencyBroadcasts;

    const prefs = await prisma.notificationPreference.upsert({
      where: { userId: req.user!.id },
      update: data,
      create: { userId: req.user!.id, ...data }
    });
    return res.json({ success: true, preferences: prefs });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
