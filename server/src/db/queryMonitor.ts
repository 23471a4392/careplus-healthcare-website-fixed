export interface QueryMetricRecord {
  label: string;
  durationMs: number;
  slow: boolean;
}

export class QueryMonitor {
  private readonly slowThresholdMs: number;
  private records: QueryMetricRecord[] = [];

  constructor(slowThresholdMs = 200) {
    this.slowThresholdMs = slowThresholdMs;
  }

  async track<T>(label: string, fn: () => Promise<T>): Promise<T> {
    const start = Date.now();
    try {
      return await fn();
    } finally {
      const durationMs = Date.now() - start;
      this.records.push({
        label,
        durationMs,
        slow: durationMs >= this.slowThresholdMs
      });
      if (this.records.length > 200) {
        this.records.shift();
      }
    }
  }

  getSummary() {
    const total = this.records.length;
    const slowCount = this.records.filter((r) => r.slow).length;
    const avgMs = total ? Number((this.records.reduce((s, r) => s + r.durationMs, 0) / total).toFixed(2)) : 0;
    return { total, slowCount, avgMs };
  }
}
