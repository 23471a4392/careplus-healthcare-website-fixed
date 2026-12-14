import { isPanicValue } from './criticalLabAlerts';

describe('criticalLabAlerts utility', () => {
  test('flags values below criticalLow as panic values', () => {
    expect(
      isPanicValue({ testCode: 'K', parameter: 'Potassium', observedValue: 2.4, criticalLow: 2.8, criticalHigh: 6.0 })
    ).toBe(true);
  });

  test('flags values above criticalHigh as panic values', () => {
    expect(
      isPanicValue({ testCode: 'K', parameter: 'Potassium', observedValue: 6.4, criticalLow: 2.8, criticalHigh: 6.0 })
    ).toBe(true);
  });

  test('accepts values on inclusive boundaries and within normal range', () => {
    expect(
      isPanicValue({ testCode: 'GLU', parameter: 'Glucose', observedValue: 95, criticalLow: 45, criticalHigh: 450 })
    ).toBe(false);
    expect(
      isPanicValue({ testCode: 'GLU', parameter: 'Glucose', observedValue: 45, criticalLow: 45, criticalHigh: 450 })
    ).toBe(false);
  });
});
