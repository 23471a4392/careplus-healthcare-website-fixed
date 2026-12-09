import { apiClient } from './apiClient';

export const clinicalApi = {
  getDiagnoses: (token: string | null) => apiClient.get('/api/diagnostics/diagnoses', token),
  createDiagnosis: (
    payload: { patientId: string; appointmentId?: string; icdCode?: string; description: string; severity: string },
    token: string | null
  ) => apiClient.post('/api/diagnostics/diagnoses', payload, token),
  getRadiologyReports: (token: string | null) => apiClient.get('/api/diagnostics/radiology', token),
  createRadiologyReport: (
    payload: { patientId: string; modality: string; findings: string; impression: string },
    token: string | null
  ) => apiClient.post('/api/diagnostics/radiology', payload, token),
  getDoctorAvailability: (doctorId: string, token: string | null) =>
    apiClient.get(`/api/schedule/availability/${doctorId}`, token),
  getLeaves: (token: string | null) => apiClient.get('/api/schedule/leaves', token),
  requestLeave: (payload: { startDate: string; endDate: string; reason: string }, token: string | null) =>
    apiClient.post('/api/schedule/leaves', payload, token),
  reviewLeave: (leaveId: string, status: 'APPROVED' | 'REJECTED', token: string | null) =>
    apiClient.patch(`/api/schedule/leaves/${leaveId}/review`, { status }, token)
};
