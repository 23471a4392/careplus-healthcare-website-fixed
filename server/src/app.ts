import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import authRoutes from './routes/auth.routes.js';
import appointmentRoutes from './routes/appointment.routes.js';
import doctorRoutes from './routes/doctor.routes.js';
import clinicalRoutes from './routes/clinical.routes.js';
import labRoutes from './routes/lab.routes.js';
import pharmacyRoutes from './routes/pharmacy.routes.js';
import nurseRoutes from './routes/nurse.routes.js';
import hospitalRoutes from './routes/hospital.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import complianceRoutes from './routes/compliance.routes.js';
import billingRoutes from './routes/billing.routes.js';
import admissionRoutes from './routes/admission.routes.js';
import messagingRoutes from './routes/messaging.routes.js';
import diagnosticsRoutes from './routes/diagnostics.routes.js';
import scheduleRoutes from './routes/schedule.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { errorHandler } from './middleware/error.middleware.js';
import { prisma } from './db/prisma.js';
import { securityHeaders } from './middleware/securityHeaders.middleware.js';
import { requestLogger } from './middleware/requestLogger.middleware.js';
import { sanitizeRequestBody } from './utils/sanitizer.js';

export const app = express();

function resolveClientDist(): string {
  const fromRoot = path.resolve(process.cwd(), 'client/dist');
  if (fs.existsSync(fromRoot)) return fromRoot;
  return path.resolve(process.cwd(), '../client/dist');
}

const clientDist = resolveClientDist();

app.use(cors({
  origin: (_origin, callback) => {
    callback(null, true);
  },
  credentials: true
}));

app.use(securityHeaders);
app.use(requestLogger);
app.use(express.json({ limit: '1mb' }));
app.use(sanitizeRequestBody);

// API Route Mounts
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/clinical', clinicalRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/nurse', nurseRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/diagnostics', diagnosticsRoutes);
app.use('/api/messaging', messagingRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/billing', billingRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString(), platform: 'CarePlus Real-Time Healthcare' });
});

app.get('/api/health/live', (_req, res) => {
  res.json({ status: 'alive', uptimeSeconds: Math.round(process.uptime()) });
});

app.get('/api/health/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ready', database: 'connected' });
  } catch (err: any) {
    res.status(503).json({ status: 'unavailable', database: 'disconnected', message: err.message });
  }
});

app.get('/api/docs', (_req, res) => {
  res.json({
    title: 'CarePlus Healthcare Management API',
    openapi: '3.0.3',
    specUrl: '/api/openapi.yaml',
    healthUrl: '/api/health',
    modules: [
      'auth', 'appointments', 'doctors', 'clinical', 'labs', 'pharmacy',
      'nurse', 'hospital', 'notifications', 'compliance', 'admin',
      'inventory', 'schedule', 'diagnostics', 'messaging', 'admissions', 'billing'
    ]
  });
});

app.get('/api/openapi.yaml', (_req, res) => {
  const candidates = [
    path.resolve(process.cwd(), 'docs/openapi.yaml'),
    path.resolve(process.cwd(), '../docs/openapi.yaml')
  ];
  const specPath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!specPath) {
    return res.status(404).json({ success: false, message: 'OpenAPI specification not found' });
  }
  return res.type('text/yaml').sendFile(specPath);
});

app.get('/api/docs', (_req, res) => {
  res.json({
    title: 'CarePlus Healthcare Management API',
    openapi: '3.0.3',
    specUrl: '/api/openapi.yaml',
    healthUrl: '/api/health',
    modules: [
      'auth', 'appointments', 'doctors', 'clinical', 'labs', 'pharmacy',
      'nurse', 'hospital', 'notifications', 'compliance', 'admin',
      'inventory', 'schedule', 'diagnostics', 'messaging', 'admissions', 'billing'
    ]
  });
});

app.get('/api/openapi.yaml', (_req, res) => {
  const candidates = [
    path.resolve(process.cwd(), 'docs/openapi.yaml'),
    path.resolve(process.cwd(), '../docs/openapi.yaml')
  ];
  const specPath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!specPath) {
    return res.status(404).json({ success: false, message: 'OpenAPI specification not found' });
  }
  return res.type('text/yaml').sendFile(specPath);
});

// Serve frontend static build
app.use(express.static(clientDist, { maxAge: '1h', etag: true }));

// Client SPA fallback
app.get('*', (req, res) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
    return res.status(404).json({ success: false, message: 'Endpoint not found' });
  }
  const indexFile = path.join(clientDist, 'index.html');
  if (fs.existsSync(indexFile)) {
    return res.sendFile(indexFile);
  }
  return res.status(200).send('CarePlus API Server Running');
});

// Centralized error handler
app.use(errorHandler);
