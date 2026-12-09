import { readStorageJson, writeStorageJson } from './useLocalStorage';

describe('safe localStorage helper tests', () => {
  test('returns fallback gracefully when window.localStorage is unavailable', () => {
    expect(readStorageJson('careplus_pref', { theme: 'light' })).toEqual({ theme: 'light' });
    expect(writeStorageJson('careplus_pref', { theme: 'dark' })).toBe(false);
  });
});
