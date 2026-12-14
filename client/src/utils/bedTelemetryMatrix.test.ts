import { BedTelemetry, getAvailableBeds } from './bedTelemetryMatrix';

describe('bedTelemetryMatrix utility', () => {
  const sampleBeds: BedTelemetry[] = [
    { bedNumber: 'ICU-101', ward: 'ICU', isOccupied: false, telemetryActive: true },
    { bedNumber: 'ICU-102', ward: 'ICU', isOccupied: true, patientId: 'pat-1', telemetryActive: true },
    { bedNumber: 'GEN-201', ward: 'General Ward', isOccupied: false, telemetryActive: false },
    { bedNumber: 'CCU-301', ward: 'CCU', isOccupied: false, telemetryActive: true }
  ];

  test('returns all unoccupied beds when ward filter is omitted', () => {
    const available = getAvailableBeds(sampleBeds);
    expect(available.map((b) => b.bedNumber)).toEqual(['ICU-101', 'GEN-201', 'CCU-301']);
  });

  test('filters unoccupied beds by requested ward', () => {
    const icuAvailable = getAvailableBeds(sampleBeds, 'ICU');
    expect(icuAvailable).toHaveLength(1);
    expect(icuAvailable[0].bedNumber).toBe('ICU-101');
  });
});
