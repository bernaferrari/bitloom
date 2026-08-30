export type AnalyticsEvent =
  | { type: "project_create"; projectId: string }
  | { type: "project_open"; projectId: string }
  | { type: "sim_run"; deltas: number; nodes: number; oscillation: boolean }
  | { type: "component_place"; typeId: string }
  | { type: "wire_add" }
  | { type: "group_create"; count: number }
  | { type: "comment_add" }
  | {
      type: "export";
      kind: "git" | "vhdl" | "verilog" | "logisim-import" | "png" | "remix" | "circ";
    }
  | { type: "debug_inspect"; node: string }
  | { type: "session_start" }
  | { type: "mission_complete"; missionId: string }
  | { type: "blueprint_save"; count: number }
  | { type: "module_fold"; count: number }
  | { type: "version_save"; name: string }
  | { type: "version_restore"; name: string }
  | { type: "export"; kind: "svg" };

export type StoredEvent = AnalyticsEvent & { t: number; id: string };

const KEY = "circuit-studio.analytics.v1";
const MAX = 500;

function read(): StoredEvent[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StoredEvent[];
  } catch {
    return [];
  }
}

function write(events: StoredEvent[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(events.slice(-MAX)));
  } catch {
    /* quota */
  }
}

export function track(event: AnalyticsEvent): void {
  if (typeof localStorage === "undefined") return;
  const row: StoredEvent = {
    ...event,
    t: Date.now(),
    id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
  };
  const all = read();
  all.push(row);
  write(all);
}

export type AnalyticsSummary = {
  total: number;
  last7d: number;
  simRuns: number;
  avgDeltas: number;
  places: number;
  wires: number;
  exports: number;
  comments: number;
  topComponents: { typeId: string; count: number }[];
  recent: StoredEvent[];
  byType: Record<string, number>;
};

export function summarize(now = Date.now()): AnalyticsSummary {
  const all = read();
  const week = now - 7 * 24 * 3600_000;
  const last7 = all.filter((e) => e.t >= week);
  const sims = all.filter((e) => e.type === "sim_run") as Extract<
    StoredEvent,
    { type: "sim_run" }
  >[];
  const places = all.filter((e) => e.type === "component_place") as Extract<
    StoredEvent,
    { type: "component_place" }
  >[];
  const byType = new Map<string, number>();
  for (const p of places) byType.set(p.typeId, (byType.get(p.typeId) ?? 0) + 1);
  const topComponents = [...byType.entries()]
    .map(([typeId, count]) => ({ typeId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const avgDeltas = sims.length
    ? Math.round(sims.reduce((s, e) => s + e.deltas, 0) / sims.length)
    : 0;
  const eventByType: Record<string, number> = {};
  for (const e of all) eventByType[e.type] = (eventByType[e.type] ?? 0) + 1;
  return {
    total: all.length,
    last7d: last7.length,
    simRuns: sims.length,
    avgDeltas,
    places: places.length,
    wires: all.filter((e) => e.type === "wire_add").length,
    exports: all.filter((e) => e.type === "export").length,
    comments: all.filter((e) => e.type === "comment_add").length,
    topComponents,
    recent: all.slice(-12).reverse(),
    byType: eventByType,
  };
}

export function clearAnalytics(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
