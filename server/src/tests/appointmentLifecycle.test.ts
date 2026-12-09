import request from 'supertest';
import { app } from '../app.js';
import { prisma } from '../db/prisma.js';

describe('Appointment Lifecycle Integration Tests', () => {
  let patientToken = '';
  let doctorToken = '';
  let doctorId = '';
  let createdId = '';

  beforeAll(async () => {
    const [p, d] = await Promise.all([
      request(app).post('/api/auth/login').send({ email: 'patient@careplus.com', password: 'password123' }),
      request(app).post('/api/auth/login').send({ email: 'doctor.arjun@careplus.com', password: 'password123' })
    ]);
    patientToken = p.body.token;
    doctorToken = d.body.token;
    doctorId = d.body.user.doctorId;
  });

  afterAll(async () => {
    if (createdId) {
      await prisma.appointment.deleteMany({ where: { id: createdId } });
    }
    await prisma.$disconnect();
  });

  test('books appointment, confirms by doctor, and handles 404 on unknown appointment', async () => {
    const uniqueDate = `2027-01-${String(Math.floor(10 + Math.random() * 18))}`;
    const bookRes = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        doctorId,
        date: uniqueDate,
        timeSlot: '03:30 PM',
        consultationType: 'Video',
        reason: 'Follow-up ECG review'
      });

    expect(bookRes.status).toBe(201);
    createdId = bookRes.body.appointment.id;

    const confirmRes = await request(app)
      .patch(`/api/appointments/${createdId}/status`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ status: 'CONFIRMED', clinicalNotes: 'Cleared for tele-visit' });

    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.appointment.status).toBe('CONFIRMED');

    const notFound = await request(app)
      .patch('/api/appointments/nonexistent-apt/status')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ status: 'CONFIRMED' });
    expect(notFound.status).toBe(404);
  });
});
