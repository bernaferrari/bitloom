const KEY = "circuit-studio.playtime.v1";

export type PlaytimeState = {
  totalMs: number;
  sessionStartedAt: number | null;
};

export function loadPlaytime(): PlaytimeState {
  if (typeof localStorage === "undefined") return { totalMs: 0, sessionStartedAt: null };
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "{}") as Partial<PlaytimeState>;
    return { totalMs: Number(p.totalMs) || 0, sessionStartedAt: null };
  } catch {
    return { totalMs: 0, sessionStartedAt: null };
  }
}

export function startPlaySession(state: PlaytimeState = loadPlaytime()): PlaytimeState {
  return { ...state, sessionStartedAt: Date.now() };
}

export function flushPlaySession(state: PlaytimeState): PlaytimeState {
  if (!state.sessionStartedAt) return state;
  const add = Math.max(0, Date.now() - state.sessionStartedAt);
  const next = { totalMs: state.totalMs + add, sessionStartedAt: Date.now() };
  if (typeof localStorage !== "undefined")
    localStorage.setItem(KEY, JSON.stringify({ totalMs: next.totalMs }));
  return next;
}

export function formatPlaytime(ms: number): string {
  const m = Math.floor(ms / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm ? `${h}h ${rm}m` : `${h}h`;
}
