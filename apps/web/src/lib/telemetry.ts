/**
 * Local-first telemetry for Steam/desktop polish.
 * Never blocks UI; ring-buffer in localStorage for crash notes.
 */

export {
  createStudyEventRecorder,
  exportStudyEvents,
  loadStudyEvents,
  summarizeStudyTasks,
  STUDY_EVENT_SCHEMA,
  STUDY_EVENT_SCHEMA_VERSION,
} from "./studyTelemetry";
export type {
  StudyEventExportV1,
  StudyEventRecorder,
  StudyEventV1,
  StudyTaskSummary,
} from "./studyTelemetry";

const CRASH_KEY = "circuit-studio.crashes.v1";
const FIRST_KEY = "circuit-studio.firstRun.v1";
const MAX_CRASHES = 20;

export type CrashNote = {
  at: number;
  message: string;
  stack?: string;
  path?: string;
  desktop?: boolean;
};

export type FirstRunState = {
  seenWelcome: boolean;
  firstSeenAt?: number;
  launchCount: number;
};

export function loadFirstRun(): FirstRunState {
  if (typeof localStorage === "undefined") return { seenWelcome: false, launchCount: 0 };
  try {
    const raw = localStorage.getItem(FIRST_KEY);
    if (!raw) return { seenWelcome: false, launchCount: 0 };
    const p = JSON.parse(raw) as FirstRunState;
    const next: FirstRunState = {
      seenWelcome: !!p.seenWelcome,
      launchCount: Number(p.launchCount) || 0,
    };
    if (p.firstSeenAt !== undefined) next.firstSeenAt = p.firstSeenAt;
    return next;
  } catch {
    return { seenWelcome: false, launchCount: 0 };
  }
}

export function markLaunch(): FirstRunState {
  const prev = loadFirstRun();
  const next: FirstRunState = {
    seenWelcome: prev.seenWelcome,
    firstSeenAt: prev.firstSeenAt ?? Date.now(),
    launchCount: prev.launchCount + 1,
  };
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(FIRST_KEY, JSON.stringify(next));
  }
  return next;
}

export function markWelcomeSeen(): FirstRunState {
  const prev = loadFirstRun();
  const next = { ...prev, seenWelcome: true, firstSeenAt: prev.firstSeenAt ?? Date.now() };
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(FIRST_KEY, JSON.stringify(next));
  }
  return next;
}

export function clearCrashes(): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(CRASH_KEY);
  } catch {
    /* */
  }
}

export function loadCrashes(): CrashNote[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(CRASH_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as CrashNote[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function recordCrash(err: unknown, path?: string): void {
  if (typeof localStorage === "undefined" && typeof window === "undefined") return;
  try {
    const message = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack?.slice(0, 2000) : undefined;
    const desktopBridge =
      typeof window !== "undefined"
        ? (
            window as unknown as {
              circuitStudioDesktop?: { reportCrash?: (p: CrashNote) => Promise<unknown> };
            }
          ).circuitStudioDesktop
        : undefined;
    const desktop = !!desktopBridge;
    const note: CrashNote = { at: Date.now(), message: message.slice(0, 500), desktop };
    if (stack !== undefined) note.stack = stack;
    if (path !== undefined) note.path = path;
    if (typeof localStorage !== "undefined") {
      const prev = loadCrashes();
      const next = [note, ...prev].slice(0, MAX_CRASHES);
      localStorage.setItem(CRASH_KEY, JSON.stringify(next));
    }
    void desktopBridge?.reportCrash?.(note);
  } catch {
    /* ignore quota */
  }
}

export function installGlobalCrashHandlers(): () => void {
  if (typeof window === "undefined") return () => {};
  const onErr = (ev: ErrorEvent) => {
    recordCrash(ev.error ?? ev.message, location.pathname);
  };
  const onRej = (ev: PromiseRejectionEvent) => {
    recordCrash(ev.reason, location.pathname);
  };
  window.addEventListener("error", onErr);
  window.addEventListener("unhandledrejection", onRej);
  return () => {
    window.removeEventListener("error", onErr);
    window.removeEventListener("unhandledrejection", onRej);
  };
}

export function isOffline(): boolean {
  return typeof navigator !== "undefined" ? !navigator.onLine : false;
}
