import { calculateVitalsAverage } from './vitalsTrendAnalyzer';

describe('vitalsTrendAnalyzer utility', () => {
  test('returns null when no vitals points are provided', () => {
    expect(calculateVitalsAverage([])).toBeNull();
  });

  test('computes rounded systolic, diastolic, and heart rate averages', () => {
    const summary = calculateVitalsAverage([
      { date: '2026-12-01', systolic: 120, diastolic: 80, heartRate: 72 },
      { date: '2026-12-05', systolic: 126, diastolic: 83, heartRate: 75 },
      { date: '2026-12-09', systolic: 122, diastolic: 79, heartRate: 71 }
    ]);

    expect(summary).toEqual({
      avgSys: 123,
      avgDia: 81,
      avgHr: 73,
      totalRecordings: 3
    });
  });
});
