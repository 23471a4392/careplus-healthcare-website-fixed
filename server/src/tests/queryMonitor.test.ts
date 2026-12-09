import { QueryMonitor } from '../db/queryMonitor.js';

describe('Database QueryMonitor Utility', () => {
  test('records query timings and flags slow operations', async () => {
    const monitor = new QueryMonitor(20);
    await monitor.track('fastQuery', async () => 'ok');
    await monitor.track('slowQuery', async () => {
      await new Promise((r) => setTimeout(r, 35));
      return 'done';
    });

    const summary = monitor.getSummary();
    expect(summary.total).toBe(2);
    expect(summary.slowCount).toBe(1);
    expect(summary.avgMs).toBeGreaterThan(0);
  });
});
