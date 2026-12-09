import { getAvailableBeds } from './bedTelemetryMatrix';
import { isPanicValue } from './criticalLabAlerts';

describe('Clinical Bed Matrix & Lab Panic Value Tests', () => {
  test('getAvailableBeds filters unoccupied beds by optional ward', () => {
    const beds = [
      { bedNumber: 'ICU-1', ward: 'ICU' as const, isOccupied: false, telemetryActive: true },
      { bedNumber: 'ICU-2', ward: 'ICU' as const, isOccupied: true, telemetryActive: true },
      { bedNumber: 'GEN-1', ward: 'General Ward' as const, isOccupied: false, telemetryActive: false }
    ];
    expect(getAvailableBeds(beds).length).toBe(2);
    expect(getAvailableBeds(beds, 'ICU').map((b) => b.bedNumber)).toEqual(['ICU-1']);
  });

  test('isPanicValue flags both critical low and critical high values', () => {
    expect(isPanicValue({ testCode: 'GLU', parameter: 'Glucose', observedValue: 35, criticalLow: 40, criticalHigh: 450 })).toBe(true);
    expect(isPanicValue({ testCode: 'GLU', parameter: 'Glucose', observedValue: 500, criticalLow: 40, criticalHigh: 450 })).toBe(true);
    expect(isPanicValue({ testCode: 'GLU', parameter: 'Glucose', observedValue: 110, criticalLow: 40, criticalHigh: 450 })).toBe(false);
  });
});
