import { emitGlobal, emitToRole, emitToUser, getIO, sendNotification } from '../realtime/socket.js';
import { prisma } from '../db/prisma.js';

describe('Realtime Socket Gateway Unit Tests', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('getIO throws descriptive error before HTTP server initialization', () => {
    expect(() => getIO()).toThrow('Socket.IO is not initialized!');
  });

  test('emit helpers degrade safely without active socket server', () => {
    expect(() => emitToUser('u1', 'ping', { ok: true })).not.toThrow();
    expect(() => emitToRole('DOCTOR', 'ping', { ok: true })).not.toThrow();
    expect(() => emitGlobal('alert', { ok: true })).not.toThrow();
  });

  test('sendNotification persists notification record in database', async () => {
    const user = await prisma.user.findUnique({ where: { email: 'patient@careplus.com' } });
    const notif = await sendNotification({
      recipientId: user!.id,
      type: 'SYSTEM_TEST',
      title: 'Socket Unit Check',
      message: 'Notification persistence check'
    });
    expect(notif).not.toBeNull();
    expect(notif?.title).toBe('Socket Unit Check');

    if (notif?.id) {
      await prisma.notification.delete({ where: { id: notif.id } });
    }
  });
});
