export type BedStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE';

export function canAssignBed(currentStatus: string): boolean {
  return currentStatus === 'AVAILABLE' || currentStatus === 'RESERVED';
}

export function calculateStayDays(admissionDate: Date, dischargeDate: Date = new Date()): number {
  const diffMs = Math.max(0, dischargeDate.getTime() - admissionDate.getTime());
  return Math.max(1, Math.ceil(diffMs / 86_400_000));
}

export function isValidBedStatus(status: string): status is BedStatus {
  return ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'MAINTENANCE'].includes(status);
}
