export type ThroughputSnapshot = {
  cps: number;
  activity: number;
  gateCount: number;
  wireCount?: number | undefined;
  toggles?: number | undefined;
};

export function computeThroughput(args: {
  cycles: number;
  wallMs: number;
  gateCount: number;
  wireCount?: number;
  toggles?: number;
}): ThroughputSnapshot {
  const sec = Math.max(0.001, args.wallMs / 1000);
  const cps = args.cycles / sec;
  const activity = Math.min(1, (args.toggles ?? 0) / Math.max(1, args.gateCount * 4));
  const snap: ThroughputSnapshot = {
    cps: Math.round(cps * 10) / 10,
    activity,
    gateCount: args.gateCount,
  };
  if (args.wireCount !== undefined) snap.wireCount = args.wireCount;
  if (args.toggles !== undefined) snap.toggles = args.toggles;
  return snap;
}

export function formatRate(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M/s`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k/s`;
  if (n >= 10) return `${Math.round(n)}/s`;
  return `${n.toFixed(1)}/s`;
}
