import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import {
  bindDebouncedDocPersistence,
  bindDebouncedDocPersistenceResult,
  loadDocFromStore,
  saveDocToStore,
  withPersistenceDatabase,
  type BinaryPersistenceStore,
} from "./persist";

afterEach(() => {
  vi.useRealTimers();
});

describe("debounced document persistence", () => {
  it("only reports the latest document revision as persisted", async () => {
    vi.useFakeTimers();
    const doc = new Y.Doc();
    const completions: Array<(saved: boolean) => void> = [];
    const persist = vi.fn(() => new Promise<boolean>((resolve) => completions.push(resolve)));
    const onPersisted = vi.fn();
    const unbind = bindDebouncedDocPersistence(doc, persist, onPersisted, 10);

    doc.getMap("circuit").set("value", 1);
    await vi.advanceTimersByTimeAsync(10);
    expect(persist).toHaveBeenCalledTimes(1);

    doc.getMap("circuit").set("value", 2);
    completions[0]?.(true);
    await Promise.resolve();
    expect(onPersisted).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(10);
    completions[1]?.(true);
    await Promise.resolve();
    expect(onPersisted).toHaveBeenCalledOnce();
    unbind();
  });

  it("does not report an in-flight write after unbinding", async () => {
    vi.useFakeTimers();
    const doc = new Y.Doc();
    let complete = (_saved: boolean) => {};
    const onPersisted = vi.fn();
    const unbind = bindDebouncedDocPersistence(
      doc,
      () =>
        new Promise<boolean>((resolve) => {
          complete = resolve;
        }),
      onPersisted,
      10,
    );

    doc.getMap("circuit").set("value", 1);
    await vi.advanceTimersByTimeAsync(10);
    unbind();
    complete(true);
    await Promise.resolve();
    expect(onPersisted).not.toHaveBeenCalled();
  });

  it("does not report a failed write as persisted", async () => {
    vi.useFakeTimers();
    const doc = new Y.Doc();
    const onPersisted = vi.fn();
    const unbind = bindDebouncedDocPersistence(doc, async () => false, onPersisted, 10);
    doc.getMap("circuit").set("value", 1);
    await vi.advanceTimersByTimeAsync(10);
    await Promise.resolve();
    expect(onPersisted).not.toHaveBeenCalled();
    unbind();
  });

  it("reports the latest failed revision through the explicit failure channel", async () => {
    vi.useFakeTimers();
    const doc = new Y.Doc();
    const onPersisted = vi.fn();
    const onFailed = vi.fn();
    const unbind = bindDebouncedDocPersistence(doc, async () => false, onPersisted, 10, onFailed);
    doc.getMap("circuit").set("value", 1);
    await vi.advanceTimersByTimeAsync(10);
    await Promise.resolve();
    expect(onPersisted).not.toHaveBeenCalled();
    expect(onFailed).toHaveBeenCalledOnce();
    unbind();
  });

  it("does not surface a stale failed write after a newer revision is scheduled", async () => {
    vi.useFakeTimers();
    const doc = new Y.Doc();
    const completions: Array<(saved: boolean) => void> = [];
    const onPersisted = vi.fn();
    const onFailed = vi.fn();
    const unbind = bindDebouncedDocPersistence(
      doc,
      () => new Promise<boolean>((resolve) => completions.push(resolve)),
      onPersisted,
      10,
      onFailed,
    );
    doc.getMap("circuit").set("value", 1);
    await vi.advanceTimersByTimeAsync(10);
    doc.getMap("circuit").set("value", 2);
    completions[0]?.(false);
    await Promise.resolve();
    expect(onFailed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(10);
    completions[1]?.(true);
    await Promise.resolve();
    expect(onPersisted).toHaveBeenCalledOnce();
    expect(onFailed).not.toHaveBeenCalled();
    unbind();
  });

  it("delivers the per-attempt result only for the latest revision", async () => {
    vi.useFakeTimers();
    const doc = new Y.Doc();
    type Result = { status: "saved" } | { status: "error"; reason: string };
    const completions: Array<(result: Result) => void> = [];
    const onLatest = vi.fn();
    const unbind = bindDebouncedDocPersistenceResult(
      doc,
      () => new Promise<Result>((resolve) => completions.push(resolve)),
      onLatest,
      10,
    );
    doc.getMap("circuit").set("value", 1);
    await vi.advanceTimersByTimeAsync(10);
    doc.getMap("circuit").set("value", 2);
    await vi.advanceTimersByTimeAsync(10);
    completions[1]?.({ status: "error", reason: "latest" });
    await Promise.resolve();
    completions[0]?.({ status: "saved" });
    await Promise.resolve();
    expect(onLatest).toHaveBeenCalledOnce();
    expect(onLatest).toHaveBeenCalledWith({ status: "error", reason: "latest" });
    unbind();
  });
});

describe("persistence outcomes", () => {
  const memoryStore = (
    initial?: ArrayBuffer,
  ): BinaryPersistenceStore & { value?: ArrayBuffer } => ({
    ...(initial ? { value: initial } : {}),
    async read() {
      return this.value;
    },
    async write(_key, value) {
      this.value = value;
    },
  });

  it("distinguishes empty storage from a stored update", async () => {
    const empty = memoryStore();
    expect((await loadDocFromStore("doc", new Y.Doc(), empty)).status).toBe("empty");

    const source = new Y.Doc();
    source.getMap("circuit").set("value", 42);
    expect((await saveDocToStore("doc", source, empty)).status).toBe("saved");
    const loaded = new Y.Doc();
    expect((await loadDocFromStore("doc", loaded, empty)).status).toBe("loaded");
    expect(loaded.getMap("circuit").get("value")).toBe(42);
  });

  it("reports corrupt updates and unavailable stores as errors", async () => {
    const corrupt = memoryStore(new Uint8Array([255, 255]).buffer);
    expect((await loadDocFromStore("doc", new Y.Doc(), corrupt)).status).toBe("error");
    const unavailable: BinaryPersistenceStore = {
      async read() {
        throw new Error("unavailable");
      },
      async write() {
        throw new Error("unavailable");
      },
    };
    expect((await loadDocFromStore("doc", new Y.Doc(), unavailable)).status).toBe("error");
    expect((await saveDocToStore("doc", new Y.Doc(), unavailable)).status).toBe("error");
  });

  it("closes the database when an operation fails", async () => {
    const close = vi.fn();
    const database = { close } as unknown as IDBDatabase;
    await expect(
      withPersistenceDatabase(
        async () => database,
        async () => {
          throw new Error("request failed");
        },
      ),
    ).rejects.toThrow("request failed");
    expect(close).toHaveBeenCalledOnce();
  });
});
