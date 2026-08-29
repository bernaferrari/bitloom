export type FramePerformanceSnapshot = Readonly<{
  samples: number;
  medianMs: number;
  p95Ms: number;
  maxMs: number;
  jankRate: number;
}>;

function percentile(sorted: readonly number[], fraction: number): number {
  if (sorted.length === 0) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))]!;
}

export class FramePerformanceWindow {
  private readonly durations: number[] = [];

  constructor(private readonly capacity = 120) {
    if (!Number.isInteger(capacity) || capacity < 1)
      throw new Error("frame performance capacity must be positive");
  }

  record(durationMs: number): FramePerformanceSnapshot {
    if (Number.isFinite(durationMs) && durationMs >= 0) {
      this.durations.push(durationMs);
      if (this.durations.length > this.capacity)
        this.durations.splice(0, this.durations.length - this.capacity);
    }
    return this.snapshot();
  }

  snapshot(): FramePerformanceSnapshot {
    const sorted = [...this.durations].sort((left, right) => left - right);
    return {
      samples: sorted.length,
      medianMs: percentile(sorted, 0.5),
      p95Ms: percentile(sorted, 0.95),
      maxMs: sorted.at(-1) ?? 0,
      jankRate:
        sorted.length === 0
          ? 0
          : sorted.filter((duration) => duration > 33.3).length / sorted.length,
    };
  }
}
