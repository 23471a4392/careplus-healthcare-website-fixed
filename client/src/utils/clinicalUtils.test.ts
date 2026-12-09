import { calculateVitalsAverage } from './vitalsTrendAnalyzer';
import { formatSOAPNote } from './soapNotesFormatter';

describe('Clinical Analytics & Documentation Utilities', () => {
  test('calculateVitalsAverage returns rounded systolic, diastolic, and pulse averages', () => {
    expect(calculateVitalsAverage([])).toBeNull();

    const avg = calculateVitalsAverage([
      { date: '2026-12-01', systolic: 120, diastolic: 80, heartRate: 70 },
      { date: '2026-12-02', systolic: 130, diastolic: 84, heartRate: 76 }
    ]);
    expect(avg).toEqual({ avgSys: 125, avgDia: 82, avgHr: 73, totalRecordings: 2 });
  });

  test('formatSOAPNote generates standardized clinical progress note template', () => {
    const formatted = formatSOAPNote({
      date: '2026-12-09',
      clinicianName: 'Dr. Arjun Rao',
      subjective: 'Mild palpitations',
      objective: 'BP 126/82 mmHg',
      assessment: 'Controlled hypertension',
      plan: 'Continue Amlodipine 5mg OD'
    });
    expect(formatted).toContain('[SOAP CLINICAL PROGRESS NOTE]');
    expect(formatted).toContain('Dr. Arjun Rao');
    expect(formatted).toContain('Continue Amlodipine 5mg OD');
  });
});
