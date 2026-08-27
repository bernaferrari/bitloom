/**
 * Versioned, local-only usability study events.
 *
 * The schema intentionally records task mechanics, not circuit contents,
 * labels, user identity, free-form text, or collaboration data. Nothing is
 * transmitted; users/researchers explicitly export the JSON artifact.
 *
 * Consent gating: nothing is collected until study consent is explicitly
 * granted (opt-in) and persisted under STUDY_CONSENT_STORAGE_KEY. Every
 * recorder append re-reads the flag, so revoking consent stops collection
 * immediately; revocation also erases collected events (see setStudyConsent).
 * Deletion (clear()) always works, consent or not.
 *
 * Settings wiring (pending, deliberate): the export surface already exists —
 * Settings → "Download study data" (`data-study-export` in
 * apps/web/src/editor/StudioSettingsFormBackup.tsx, backed by
 * exportStudyData in CircuitStudioApp.tsx). The consent toggle still needs a
 * preference port row in STUDIO_PREFERENCE_PORTS (studioSettingsModel.ts)
 * plus en/pt-BR i18n keys, which live outside this module; until that seam is
 * wired the recorder stays dormant (records nothing) by design.
 */

export const STUDY_EVENT_SCHEMA = "signal-foundry.study-events" as const;
export const STUDY_EVENT_SCHEMA_VERSION = 1 as const;
export const STUDY_EVENT_STORAGE_KEY = "circuit-studio.study-events.v1";
export const STUDY_CONSENT_STORAGE_KEY = "circuit-studio.study-consent.v1";
export const DEFAULT_STUDY_EVENT_LIMIT = 5_000;

export type StudyStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type StudyEventBase = {
  schemaVersion: typeof STUDY_EVENT_SCHEMA_VERSION;
  eventId: string;
  sessionId: string;
  sequence: number;
  at: number;
  taskId: string;
};

export type StudyEventV1 =
  | (StudyEventBase & { kind: "task_started" })
  | (StudyEventBase & { kind: "retry"; attempt: number })
  | (StudyEventBase & { kind: "hint_used"; hintId?: string })
  | (StudyEventBase & { kind: "error"; code: string })
  | (StudyEventBase & { kind: "undo"; count: number })
  | (StudyEventBase & {
      kind: "task_completed" | "task_abandoned";
      durationMs: number;
      retries: number;
      hints: number;
      errors: number;
      undos: number;
    });

export type StudyEventExportV1 = {
  schema: typeof STUDY_EVENT_SCHEMA;
  schemaVersion: typeof STUDY_EVENT_SCHEMA_VERSION;
  exportedAt: number;
  events: StudyEventV1[];
};

export type StudyTaskSummary = {
  taskId: string;
  sessionId: string;
  startedAt: number;
  endedAt?: number;
  outcome: "active" | "completed" | "abandoned";
  durationMs: number;
  retries: number;
  hints: number;
  errors: number;
  undos: number;
};

export type StudyEventRecorder = {
  startTask(taskId: string): StudyEventV1 | null;
  recordRetry(taskId: string): StudyEventV1 | null;
  recordHint(taskId: string, hintId?: string): StudyEventV1 | null;
  recordError(taskId: string, code: string): StudyEventV1 | null;
  recordUndo(taskId: string, count?: number): StudyEventV1 | null;
  completeTask(taskId: string): StudyEventV1 | null;
  abandonTask(taskId: string): StudyEventV1 | null;
  events(): StudyEventV1[];
  exportJson(pretty?: boolean): string;
  clear(): void;
};

export type CreateStudyEventRecorderOptions = {
  sessionId?: string;
  storage?: StudyStorage | null;
  now?: () => number;
  maxEvents?: number;
};

function defaultStorage(): StudyStorage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** True only when the user explicitly opted in; absent or garbage means no. */
export function readStudyConsent(storage: StudyStorage | null = defaultStorage()): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(STUDY_CONSENT_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

/**
 * Persist the opt-in flag. Revoking consent also deletes collected events —
 * "off" must mean no study data exists, not "paused". Never throws.
 */
export function setStudyConsent(
  granted: boolean,
  storage: StudyStorage | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(STUDY_CONSENT_STORAGE_KEY, granted ? "true" : "false");
    if (!granted) storage.removeItem(STUDY_EVENT_STORAGE_KEY);
  } catch {
    // Study instrumentation must never interrupt the editor.
  }
}

function safeToken(value: string, fallback: string, maxLength = 120): string {
  const normalized = value
    .trim()
    .replace(/[^a-zA-Z0-9._:-]+/g, "-")
    .slice(0, maxLength);
  return normalized || fallback;
}

function safeErrorCode(value: string): string {
  const normalized = value.trim();
  return /^[a-zA-Z0-9._:-]{1,80}$/.test(normalized) ? normalized : "invalid-error-code";
}

function safeInteger(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : fallback;
}

function eventLooksValid(value: unknown): value is StudyEventV1 {
  if (!value || typeof value !== "object") return false;
  const event = value as Partial<StudyEventV1>;
  if (
    event.schemaVersion !== STUDY_EVENT_SCHEMA_VERSION ||
    typeof event.eventId !== "string" ||
    typeof event.sessionId !== "string" ||
    typeof event.taskId !== "string" ||
    typeof event.sequence !== "number" ||
    typeof event.at !== "number" ||
    !Number.isFinite(event.sequence) ||
    !Number.isFinite(event.at)
  )
    return false;
  switch (event.kind) {
    case "task_started":
      return true;
    case "retry":
      return typeof event.attempt === "number" && Number.isFinite(event.attempt);
    case "hint_used":
      return event.hintId === undefined || typeof event.hintId === "string";
    case "error":
      return typeof event.code === "string";
    case "undo":
      return typeof event.count === "number" && Number.isFinite(event.count);
    case "task_completed":
    case "task_abandoned":
      return [event.durationMs, event.retries, event.hints, event.errors, event.undos].every(
        (field) => typeof field === "number" && Number.isFinite(field),
      );
    default:
      return false;
  }
}

export function loadStudyEvents(storage: StudyStorage | null = defaultStorage()): StudyEventV1[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STUDY_EVENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(eventLooksValid);
  } catch {
    return [];
  }
}

function summarizeSessionTask(
  events: StudyEventV1[],
  sessionId: string,
  taskId: string,
  now: number,
): StudyTaskSummary | null {
  const taskEvents = events.filter(
    (event) => event.sessionId === sessionId && event.taskId === taskId,
  );
  let startIndex = -1;
  for (let index = taskEvents.length - 1; index >= 0; index -= 1) {
    if (taskEvents[index]?.kind === "task_started") {
      startIndex = index;
      break;
    }
  }
  if (startIndex < 0) return null;
  const window = taskEvents.slice(startIndex);
  const started = window[0]!;
  const end = window.find(
    (event) => event.kind === "task_completed" || event.kind === "task_abandoned",
  );
  return {
    taskId,
    sessionId,
    startedAt: started.at,
    ...(end ? { endedAt: end.at } : {}),
    outcome:
      end?.kind === "task_completed"
        ? "completed"
        : end?.kind === "task_abandoned"
          ? "abandoned"
          : "active",
    durationMs: safeInteger((end?.at ?? now) - started.at),
    retries: window.filter((event) => event.kind === "retry").length,
    hints: window.filter((event) => event.kind === "hint_used").length,
    errors: window.filter((event) => event.kind === "error").length,
    undos: window.reduce((total, event) => total + (event.kind === "undo" ? event.count : 0), 0),
  };
}

export function summarizeStudyTasks(events: StudyEventV1[], now = Date.now()): StudyTaskSummary[] {
  const keys = new Set(events.map((event) => `${event.sessionId}\u0000${event.taskId}`));
  const summaries: StudyTaskSummary[] = [];
  for (const key of keys) {
    const [sessionId, taskId] = key.split("\u0000");
    if (!sessionId || !taskId) continue;
    const summary = summarizeSessionTask(events, sessionId, taskId, now);
    if (summary) summaries.push(summary);
  }
  return summaries.sort((a, b) => a.startedAt - b.startedAt);
}

export function exportStudyEvents(
  events: StudyEventV1[],
  exportedAt = Date.now(),
  pretty = true,
): string {
  const artifact: StudyEventExportV1 = {
    schema: STUDY_EVENT_SCHEMA,
    schemaVersion: STUDY_EVENT_SCHEMA_VERSION,
    exportedAt: safeInteger(exportedAt),
    events: events.filter(eventLooksValid),
  };
  return JSON.stringify(artifact, null, pretty ? 2 : 0);
}

export function createStudyEventRecorder(
  options: CreateStudyEventRecorderOptions = {},
): StudyEventRecorder {
  const now = options.now ?? Date.now;
  const storage = options.storage === undefined ? defaultStorage() : options.storage;
  const sessionId = safeToken(options.sessionId ?? `local-${safeInteger(now())}`, "local-session");
  const maxEvents = Math.max(1, safeInteger(options.maxEvents, DEFAULT_STUDY_EVENT_LIMIT));
  let stored = loadStudyEvents(storage).slice(-maxEvents);
  let sequence = stored.reduce(
    (highest, event) =>
      event.sessionId === sessionId ? Math.max(highest, event.sequence) : highest,
    0,
  );

  function persist(): void {
    if (!storage) return;
    try {
      storage.setItem(STUDY_EVENT_STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Study instrumentation must never interrupt the editor.
    }
  }

  function append<T extends Omit<StudyEventV1, keyof StudyEventBase>>(
    taskIdInput: string,
    details: T,
  ): StudyEventV1 | null {
    // Consent gate: re-read per append so revocation stops collection immediately.
    if (!readStudyConsent(storage)) return null;
    const taskId = safeToken(taskIdInput, "unknown-task");
    sequence += 1;
    const event = {
      schemaVersion: STUDY_EVENT_SCHEMA_VERSION,
      eventId: `${sessionId}:${sequence}`,
      sessionId,
      sequence,
      at: safeInteger(now()),
      taskId,
      ...details,
    } as StudyEventV1;
    stored = [...stored, event].slice(-maxEvents);
    persist();
    return event;
  }

  function finish(
    taskIdInput: string,
    outcome: "task_completed" | "task_abandoned",
  ): StudyEventV1 | null {
    const taskId = safeToken(taskIdInput, "unknown-task");
    const at = safeInteger(now());
    const summary = summarizeSessionTask(stored, sessionId, taskId, at);
    if (!summary || summary.outcome !== "active") return null;
    return append(taskId, {
      kind: outcome,
      durationMs: summary.durationMs,
      retries: summary.retries,
      hints: summary.hints,
      errors: summary.errors,
      undos: summary.undos,
    });
  }

  return {
    startTask: (taskId) => append(taskId, { kind: "task_started" }),
    recordRetry: (taskId) => {
      const summary = summarizeSessionTask(
        stored,
        sessionId,
        safeToken(taskId, "unknown-task"),
        safeInteger(now()),
      );
      return append(taskId, { kind: "retry", attempt: (summary?.retries ?? 0) + 1 });
    },
    recordHint: (taskId, hintId) =>
      append(taskId, {
        kind: "hint_used",
        ...(hintId ? { hintId: safeToken(hintId, "hint", 80) } : {}),
      }),
    recordError: (taskId, code) =>
      append(taskId, {
        kind: "error",
        code: safeErrorCode(code),
      }),
    recordUndo: (taskId, count = 1) =>
      append(taskId, {
        kind: "undo",
        count: Math.max(1, safeInteger(count, 1)),
      }),
    completeTask: (taskId) => finish(taskId, "task_completed"),
    abandonTask: (taskId) => finish(taskId, "task_abandoned"),
    events: () => stored.slice(),
    exportJson: (pretty = true) => exportStudyEvents(stored, safeInteger(now()), pretty),
    clear: () => {
      stored = [];
      sequence = 0;
      try {
        storage?.removeItem(STUDY_EVENT_STORAGE_KEY);
      } catch {
        // Study instrumentation must never interrupt the editor.
      }
    },
  };
}
