import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Clinical Messaging Integration Tests', () => {
  let docToken = '';
  let nurseToken = '';
  let nurseUserId = '';
  let docUserId = '';
  let createdMsgId = '';

  beforeAll(async () => {
    const [dRes, nRes] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'doctor.arjun@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'nurse.sarah@careplus.com', password: 'password123' })
    ]);
    docToken = dRes.body.token;
    docUserId = dRes.body.user.id;
    nurseToken = nRes.body.token;
    nurseUserId = nRes.body.user.id;
  });

  afterAll(async () => {
    if (createdMsgId) {
      await prisma.message.deleteMany({ where: { id: createdMsgId } });
    }
    await prisma.$disconnect();
  });

  test('sends message, retrieves conversation history, and enforces read authorization', async () => {
    const sendRes = await request(app)
      .post('/api/messaging')
      .set('Authorization', `Bearer ${docToken}`)
      .send({ recipientId: nurseUserId, content: 'Please monitor Ward 101 vitals hourly.' });
    expect(sendRes.status).toBe(201);
    createdMsgId = sendRes.body.message.id;

    const threadRes = await request(app)
      .get(`/api/messaging/with/${docUserId}`)
      .set('Authorization', `Bearer ${nurseToken}`);
    expect(threadRes.status).toBe(200);
    expect(threadRes.body.messages.some((m: any) => m.id === createdMsgId)).toBe(true);

    // Sender cannot mark recipient message read
    const forbiddenRead = await request(app)
      .patch(`/api/messaging/${createdMsgId}/read`)
      .set('Authorization', `Bearer ${docToken}`);
    expect(forbiddenRead.status).toBe(403);

    // Recipient marks message read
    const okRead = await request(app)
      .patch(`/api/messaging/${createdMsgId}/read`)
      .set('Authorization', `Bearer ${nurseToken}`);
    expect(okRead.status).toBe(200);
    expect(okRead.body.message.isRead).toBe(true);
  });
});
