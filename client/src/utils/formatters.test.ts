import { formatClinicalDate, formatCurrencyInr, getInitials, truncateText } from './formatters';

describe('Client Formatters Unit Tests', () => {
  test('formats INR currency amounts cleanly', () => {
    expect(formatCurrencyInr(1250)).toBe('₹1,250');
    expect(formatCurrencyInr(0)).toBe('₹0');
  });

  test('computes doctor and patient monogram initials', () => {
    expect(getInitials('Dr. Arjun Rao')).toBe('AR');
    expect(getInitials('Alice Morgan')).toBe('AM');
    expect(getInitials('')).toBe('CP');
  });

  test('handles missing/invalid dates and truncates long clinical notes', () => {
    expect(formatClinicalDate(null)).toBe('—');
    expect(truncateText('Short note', 50)).toBe('Short note');
    expect(truncateText('Very long diagnostic impression note here', 15)).toBe('Very long di...');
  });
});
