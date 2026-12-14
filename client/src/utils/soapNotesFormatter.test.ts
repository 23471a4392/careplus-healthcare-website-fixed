import { formatSOAPNote } from './soapNotesFormatter';

describe('soapNotesFormatter utility', () => {
  test('formats full SOAP clinical progress note with metadata header', () => {
    const formatted = formatSOAPNote({
      date: '2026-12-09',
      clinicianName: 'Dr. Arjun Rao',
      subjective: 'Mild exertional dyspnea for 2 days',
      objective: 'BP 128/82 mmHg, SpO2 98% on room air',
      assessment: 'Stable hypertension, rule out anemia',
      plan: 'Order CBC, continue current antihypertensive regimen'
    });

    expect(formatted).toContain('[SOAP CLINICAL PROGRESS NOTE]');
    expect(formatted).toContain('Date: 2026-12-09 | Clinician: Dr. Arjun Rao');
    expect(formatted).toContain('S (Subjective): Mild exertional dyspnea for 2 days');
    expect(formatted).toContain('O (Objective):  BP 128/82 mmHg, SpO2 98% on room air');
    expect(formatted).toContain('A (Assessment): Stable hypertension, rule out anemia');
    expect(formatted).toContain('P (Plan):        Order CBC, continue current antihypertensive regimen');
  });
});
