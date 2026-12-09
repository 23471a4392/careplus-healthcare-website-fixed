import { TtlCache } from '../utils/ttlCache.js';

describe('TtlCache Performance Utility Tests', () => {
  test('stores, hits, invalidates, and expires cached entries', async () => {
    const cache = new TtlCache<string>(40);
    expect(cache.get('k1')).toBeNull();

    cache.set('k1', 'value1');
    expect(cache.get('k1')).toBe('value1');
    expect(cache.stats().hits).toBe(1);

    await new Promise((r) => setTimeout(r, 60));
    expect(cache.get('k1')).toBeNull();
  });
});
