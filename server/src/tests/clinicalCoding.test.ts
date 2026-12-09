import { isValidIcd10Code, isValidRadiologyModality, isValidSeverity } from '../utils/clinicalCoding.js';

describe('Clinical Coding Utility Unit Tests', () => {
  test('validates standard ICD-10 diagnostic codes', () => {
    expect(isValidIcd10Code('I10')).toBe(true);
    expect(isValidIcd10Code('E11.9')).toBe(true);
    expect(isValidIcd10Code('INVALID-999')).toBe(false);
  });

  test('validates clinical severities and radiology modalities', () => {
    expect(isValidSeverity('Critical')).toBe(true);
    expect(isValidSeverity('Extreme')).toBe(false);
    expect(isValidRadiologyModality('MRI')).toBe(true);
    expect(isValidRadiologyModality('Laser')).toBe(false);
  });
});
