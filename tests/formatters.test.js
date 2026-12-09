import { describe, expect, test, beforeEach } from '@jest/globals';
import { formatCurrency, formatDate, formatStatus, truncate } from '../assets/utils/formatters.js';
import { load, save, remove, exportAll } from '../assets/utils/storage.js';

describe('CarePlus formatters & storage helpers', () => {
  beforeEach(() => {
    const store = new Map();
    global.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: (k) => { store.delete(k); }
    };
  });

  test('formats INR currency, ISO dates, statuses, and truncates strings', () => {
    expect(formatCurrency(800)).toContain('800');
    expect(formatCurrency('N/A')).toBe('N/A');
    expect(formatDate('')).toBe('');
    expect(formatDate('2026-12-09')).toContain('2026');
    expect(formatStatus('Confirmed')).toBe('success');
    expect(formatStatus('Pending')).toBe('warning');
    expect(formatStatus('Cancelled')).toBe('danger');
    expect(formatStatus('Other')).toBe('default');
    expect(truncate('Short text', 20)).toBe('Short text');
    expect(truncate('Long clinical observation note', 10)).toBe('Long clin…');
  });

  test('saves, loads, removes, and exports localStorage keys safely', () => {
    expect(save('prefs', { dark: true })).toBe(true);
    expect(load('prefs', null)).toEqual({ dark: true });
    expect(exportAll(['prefs', 'missing'])).toEqual({ prefs: { dark: true }, missing: null });
    remove('prefs');
    expect(load('prefs', 'fallback')).toBe('fallback');
  });
});
