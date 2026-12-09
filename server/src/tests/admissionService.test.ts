import { calculateStayDays, canAssignBed, isValidBedStatus } from '../services/admission.service.js';

describe('Admission Domain Service Unit Tests', () => {
  test('validates bed assignment availability rules', () => {
    expect(canAssignBed('AVAILABLE')).toBe(true);
    expect(canAssignBed('RESERVED')).toBe(true);
    expect(canAssignBed('OCCUPIED')).toBe(false);
    expect(canAssignBed('MAINTENANCE')).toBe(false);
  });

  test('computes minimum 1-day stay and multi-day inpatient stays', () => {
    const start = new Date('2026-12-01T10:00:00Z');
    const endSameDay = new Date('2026-12-01T18:00:00Z');
    const endThreeDays = new Date('2026-12-04T10:00:00Z');
    expect(calculateStayDays(start, endSameDay)).toBe(1);
    expect(calculateStayDays(start, endThreeDays)).toBe(3);
  });

  test('checks valid bed status enum values', () => {
    expect(isValidBedStatus('AVAILABLE')).toBe(true);
    expect(isValidBedStatus('INVALID')).toBe(false);
  });
});
