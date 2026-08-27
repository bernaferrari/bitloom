import { describe, expect, it } from "vitest";
import {
  createStudyEventRecorder,
  readStudyConsent,
  setStudyConsent,
  STUDY_CONSENT_STORAGE_KEY,
  STUDY_EVENT_SCHEMA,
  STUDY_EVENT_SCHEMA_VERSION,
  STUDY_EVENT_STORAGE_KEY,
  summarizeStudyTasks,
  type StudyStorage,
} from "./studyTelemetry";

function memoryStorage(): StudyStorage {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

describe("local study telemetry", () => {
  it("records a versioned task timeline and measured completion summary", () => {
    const storage = memoryStorage();
    setStudyConsent(true, storage);
    let at = 1_000;
    const recorder = createStudyEventRecorder({
      sessionId: "study-a",
      storage,
      now: () => at,
    });

    recorder.startTask("first-light");
    at += 100;
    recorder.recordRetry("first-light");
    recorder.recordHint("first-light", "wire-output");
    recorder.recordError("first-light", "simulation.oscillation");
    recorder.recordUndo("first-light", 2);
    at += 900;
    const completed = recorder.completeTask("first-light");

    expect(completed).toMatchObject({
      schemaVersion: STUDY_EVENT_SCHEMA_VERSION,
      kind: "task_completed",
      durationMs: 1_000,
      retries: 1,
      hints: 1,
      errors: 1,
      undos: 2,
    });
    expect(recorder.events().map((event) => event.kind)).toEqual([
      "task_started",
      "retry",
      "hint_used",
      "error",
      "undo",
      "task_completed",
    ]);
    expect(storage.getItem(STUDY_EVENT_STORAGE_KEY)).toContain("first-light");

    const artifact = JSON.parse(recorder.exportJson()) as Record<string, unknown>;
    expect(artifact.schema).toBe(STUDY_EVENT_SCHEMA);
    expect(artifact.schemaVersion).toBe(STUDY_EVENT_SCHEMA_VERSION);
    expect(Array.isArray(artifact.events)).toBe(true);
  });

  it("records abandonment, rejects duplicate endings, and summarizes active tasks", () => {
    const storage = memoryStorage();
    setStudyConsent(true, storage);
    let at = 2_000;
    const recorder = createStudyEventRecorder({
      sessionId: "study-b",
      storage,
      now: () => at,
    });
    recorder.startTask("mux");
    at += 250;
    recorder.recordUndo("mux");
    const abandoned = recorder.abandonTask("mux");

    expect(abandoned).toMatchObject({
      kind: "task_abandoned",
      durationMs: 250,
      undos: 1,
    });
    expect(recorder.completeTask("mux")).toBeNull();
    expect(summarizeStudyTasks(recorder.events(), at)).toMatchObject([
      { taskId: "mux", outcome: "abandoned", durationMs: 250 },
    ]);

    recorder.startTask("decoder");
    at += 125;
    expect(summarizeStudyTasks(recorder.events(), at)[1]).toMatchObject({
      taskId: "decoder",
      outcome: "active",
      durationMs: 125,
    });
  });

  it("sanitizes identifiers, bounds storage, and never stores free-form error text", () => {
    const storage = memoryStorage();
    setStudyConsent(true, storage);
    const recorder = createStudyEventRecorder({
      sessionId: "session with spaces",
      storage,
      now: () => 4_000,
      maxEvents: 3,
    });
    recorder.startTask("task with spaces");
    recorder.recordHint("task with spaces", "hint / secret");
    recorder.recordError("task with spaces", "bad input: user@example.com");
    recorder.recordRetry("task with spaces");

    const events = recorder.events();
    expect(events).toHaveLength(3);
    expect(events[0]).toMatchObject({
      sessionId: "session-with-spaces",
      taskId: "task-with-spaces",
    });
    expect(events.find((event) => event.kind === "error")).toMatchObject({
      code: "invalid-error-code",
    });
  });
});

describe("study telemetry consent gating", () => {
  it("collects nothing until consent is granted", () => {
    const storage = memoryStorage();
    const recorder = createStudyEventRecorder({ sessionId: "gated", storage, now: () => 5_000 });

    expect(recorder.startTask("first-light")).toBeNull();
    expect(recorder.recordError("first-light", "sim.oscillation")).toBeNull();
    expect(recorder.completeTask("first-light")).toBeNull();
    expect(recorder.events()).toEqual([]);
    expect(storage.getItem(STUDY_EVENT_STORAGE_KEY)).toBeNull();
    expect(JSON.parse(recorder.exportJson()).events).toEqual([]);
  });

  it("treats absent or garbage consent values as no consent", () => {
    const storage = memoryStorage();
    storage.setItem(STUDY_CONSENT_STORAGE_KEY, "yes");
    expect(readStudyConsent(storage)).toBe(false);

    const recorder = createStudyEventRecorder({ storage, now: () => 5_000 });
    expect(recorder.startTask("first-light")).toBeNull();
    expect(storage.getItem(STUDY_EVENT_STORAGE_KEY)).toBeNull();
  });

  it("persists consent so a later recorder instance resumes collection", () => {
    const storage = memoryStorage();
    setStudyConsent(true, storage);
    createStudyEventRecorder({ sessionId: "a", storage, now: () => 6_000 }).startTask("mux");

    const second = createStudyEventRecorder({ sessionId: "b", storage, now: () => 6_100 });
    expect(second.events()).toHaveLength(1);
    second.startTask("decoder");
    expect(JSON.parse(storage.getItem(STUDY_EVENT_STORAGE_KEY) ?? "[]")).toHaveLength(2);
    const artifact = JSON.parse(second.exportJson()) as { events: unknown[] };
    expect(artifact.events).toHaveLength(2);
  });

  it("revoking consent erases collected events and stops collection", () => {
    const storage = memoryStorage();
    setStudyConsent(true, storage);
    const recorder = createStudyEventRecorder({ sessionId: "c", storage, now: () => 7_000 });
    recorder.startTask("adder");
    expect(storage.getItem(STUDY_EVENT_STORAGE_KEY)).toContain("adder");

    setStudyConsent(false, storage);
    expect(readStudyConsent(storage)).toBe(false);
    expect(storage.getItem(STUDY_EVENT_STORAGE_KEY)).toBeNull();
    expect(recorder.startTask("adder")).toBeNull();
    expect(storage.getItem(STUDY_EVENT_STORAGE_KEY)).toBeNull();
  });

  it("delete-all works without consent and removes stored events", () => {
    const storage = memoryStorage();
    storage.setItem(STUDY_EVENT_STORAGE_KEY, '[{"bogus":true}]');
    const recorder = createStudyEventRecorder({ storage, now: () => 8_000 });

    recorder.clear();

    expect(storage.getItem(STUDY_EVENT_STORAGE_KEY)).toBeNull();
    expect(recorder.events()).toEqual([]);
  });
});
