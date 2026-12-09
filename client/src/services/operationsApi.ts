import { apiClient } from './apiClient';

export const operationsApi = {
  // Billing & Insurance
  getInvoices: (token: string | null) => apiClient.get('/api/billing/invoices', token),
  createInvoice: (
    payload: { patientId: string; items: Array<{ description: string; quantity: number; unitPrice: number }>; taxRatePercent?: number },
    token: string | null
  ) => apiClient.post('/api/billing/invoices', payload, token),
  payInvoice: (invoiceId: string, payload: { amount: number; paymentMethod: string }, token: string | null) =>
    apiClient.post(`/api/billing/invoices/${invoiceId}/pay`, payload, token),
  getInsurancePolicies: (token: string | null) => apiClient.get('/api/billing/insurance', token),

  // Admissions & Beds
  getAdmissions: (token: string | null) => apiClient.get('/api/admissions', token),
  admitPatient: (payload: { patientId: string; bedId: string; diagnosis: string }, token: string | null) =>
    apiClient.post('/api/admissions', payload, token),
  dischargePatient: (admissionId: string, token: string | null) =>
    apiClient.patch(`/api/admissions/${admissionId}/discharge`, {}, token),
  updateBedStatus: (bedId: string, status: string, token: string | null) =>
    apiClient.patch(`/api/admissions/beds/${bedId}/status`, { status }, token),

  // Inventory & Suppliers
  getLowStock: (token: string | null) => apiClient.get('/api/inventory/low-stock', token),
  restockMedicine: (id: string, quantity: number, token: string | null) =>
    apiClient.post(`/api/inventory/${id}/restock`, { quantity }, token),
  getSuppliers: (token: string | null) => apiClient.get('/api/inventory/suppliers', token),

  // Messaging & Notifications
  getMessageContacts: (token: string | null) => apiClient.get('/api/messaging/contacts', token),
  getThread: (peerId: string, token: string | null) => apiClient.get(`/api/messaging/with/${peerId}`, token),
  sendMessage: (recipientId: string, content: string, token: string | null) =>
    apiClient.post('/api/messaging', { recipientId, content }, token),
  getNotificationPrefs: (token: string | null) => apiClient.get('/api/notifications/preferences', token),
  updateNotificationPrefs: (prefs: Record<string, boolean>, token: string | null) =>
    apiClient.put('/api/notifications/preferences', prefs, token),

  // Admin & Compliance
  getAdminTelemetry: (token: string | null) => apiClient.get('/api/admin/telemetry', token),
  getAdminUsers: (token: string | null) => apiClient.get('/api/admin/users', token),
  toggleUserStatus: (userId: string, isActive: boolean, token: string | null) =>
    apiClient.patch(`/api/admin/users/${userId}/status`, { isActive }, token),
  getComplianceSummary: (token: string | null) => apiClient.get('/api/compliance/audit-summary', token)
};
