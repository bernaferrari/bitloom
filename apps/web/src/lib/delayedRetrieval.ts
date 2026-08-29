/** Delayed retrieval — reopen held-out style items after a cooldown. */
const KEY = "circuit-studio.delayed.v1";
const COOLDOWN_MS = 1000 * 60 * 60 * 12; // 12h internal "next day" beat

export type DelayedState = {
  unlockedAt?: number;
  completedAt?: number;
};

export function loadDelayed(): DelayedState {
  if (typeof localStorage === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as DelayedState;
  } catch {
    return {};
  }
}

export function markCertFinishedForDelay(): void {
  if (typeof localStorage === "undefined") return;
  const prev = loadDelayed();
  if (prev.unlockedAt) return;
  localStorage.setItem(KEY, JSON.stringify({ ...prev, unlockedAt: Date.now() }));
}

export function delayedReady(now = Date.now()): boolean {
  const s = loadDelayed();
  if (!s.unlockedAt) return false;
  if (s.completedAt) return false;
  return now - s.unlockedAt >= COOLDOWN_MS;
}

/** Dev/test: force ready immediately after unlock. */
export function delayedReadyOrDebug(now = Date.now()): boolean {
  const s = loadDelayed();
  if (!s.unlockedAt || s.completedAt) return delayedReady(now);
  if (
    typeof localStorage !== "undefined" &&
    localStorage.getItem("circuit-studio.delayed.debug") === "1"
  ) {
    return true;
  }
  return delayedReady(now);
}

export function markDelayedComplete(): void {
  if (typeof localStorage === "undefined") return;
  const prev = loadDelayed();
  localStorage.setItem(KEY, JSON.stringify({ ...prev, completedAt: Date.now() }));
}

export function msUntilDelayed(now = Date.now()): number {
  const s = loadDelayed();
  if (!s.unlockedAt || s.completedAt) return 0;
  return Math.max(0, COOLDOWN_MS - (now - s.unlockedAt));
}

const PATH_KEY = "circuit-studio.delayed.path.v1";

export type PathDelayedState = {
  unlockedAt?: number;
  stageId?: string;
  completedAt?: number;
};

export function loadPathDelayed(): PathDelayedState {
  if (typeof localStorage === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(PATH_KEY) || "{}") as PathDelayedState;
  } catch {
    return {};
  }
}

export function markStageForPathDelay(stageId: string): void {
  if (typeof localStorage === "undefined") return;
  const prev = loadPathDelayed();
  localStorage.setItem(
    PATH_KEY,
    JSON.stringify({ unlockedAt: Date.now(), stageId, completedAt: prev.completedAt }),
  );
}

export function pathDelayedReady(now = Date.now()): boolean {
  const s = loadPathDelayed();
  if (!s.unlockedAt || s.completedAt) return false;
  if (
    typeof localStorage !== "undefined" &&
    localStorage.getItem("circuit-studio.delayed.debug") === "1"
  ) {
    return true;
  }
  return now - s.unlockedAt >= COOLDOWN_MS;
}

export function markPathDelayedComplete(): void {
  if (typeof localStorage === "undefined") return;
  const prev = loadPathDelayed();
  localStorage.setItem(PATH_KEY, JSON.stringify({ ...prev, completedAt: Date.now() }));
}

export type DelayedUiStatus = "locked_no_cert" | "cooldown" | "ready" | "done";

/** Player-facing delayed retrieval state for Home / quiz chrome. */
export function delayedStatus(now = Date.now()): DelayedUiStatus {
  const s = loadDelayed();
  if (s.completedAt) return "done";
  if (!s.unlockedAt) return "locked_no_cert";
  if (delayedReadyOrDebug(now)) return "ready";
  return "cooldown";
}

export type DelayedLocale = "en" | "pt-BR";

/** Compact countdown like "11h 20m" or "Ready". */
export function formatDelayedCountdown(now = Date.now(), locale: DelayedLocale = "en"): string {
  const st = delayedStatus(now);
  if (st === "done") return locale === "pt-BR" ? "Concluído" : "Complete";
  if (st === "ready") return locale === "pt-BR" ? "Pronto" : "Ready";
  if (st === "locked_no_cert") return locale === "pt-BR" ? "Após a cert" : "After cert";
  const ms = msUntilDelayed(now);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h <= 0) return m <= 1 ? "~1m" : `${m}m`;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

/** Suffix after countdown on Home (“ · open” / “ left”). */
export function delayedStatusSuffix(now = Date.now(), locale: DelayedLocale = "en"): string {
  const st = delayedStatus(now);
  if (st === "ready") return locale === "pt-BR" ? " · abrir" : " · open";
  if (st === "cooldown") return locale === "pt-BR" ? " restantes" : " left";
  return "";
}
