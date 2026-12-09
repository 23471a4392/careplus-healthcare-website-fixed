import { Router, Response } from 'express';
import { prisma } from '../db/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware.js';
import { emitToUser } from '../realtime/socket.js';

const router = Router();

// GET /api/messaging/contacts
router.get('/contacts', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const contacts = await prisma.user.findMany({
      where: { id: { not: req.user!.id }, isActive: true },
      select: { id: true, firstName: true, lastName: true, roleName: true, email: true },
      orderBy: { firstName: 'asc' },
      take: 30
    });
    res.json({
      success: true,
      contacts: contacts.map((c) => ({
        id: c.id,
        name: `${c.firstName} ${c.lastName}`.trim(),
        role: c.roleName,
        email: c.email
      }))
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/messaging/with/:peerId
router.get('/with/:peerId', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const myId = req.user!.id;
    const { peerId } = req.params;
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: myId, recipientId: peerId },
          { senderId: peerId, recipientId: myId }
        ]
      },
      orderBy: { createdAt: 'asc' },
      take: 100
    });
    res.json({ success: true, messages });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/messaging
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { recipientId, content } = req.body;
    if (!recipientId || !content || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ success: false, message: 'recipientId and non-empty content are required.' });
    }

    const recipient = await prisma.user.findUnique({ where: { id: recipientId } });
    if (!recipient) {
      return res.status(404).json({ success: false, message: 'Recipient user not found.' });
    }

    const message = await prisma.message.create({
      data: {
        senderId: req.user!.id,
        recipientId,
        content: content.trim()
      }
    });

    emitToUser(recipientId, 'new_message', {
      ...message,
      senderName: `${req.user!.firstName} ${req.user!.lastName}`
    });

    return res.status(201).json({ success: true, message });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/messaging/:id/read
router.patch('/:id/read', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.message.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }
    if (existing.recipientId !== req.user!.id) {
      return res.status(403).json({ success: false, message: 'Only the recipient can mark this message read.' });
    }
    const updated = await prisma.message.update({
      where: { id: existing.id },
      data: { isRead: true }
    });
    return res.json({ success: true, message: updated });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
