import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { bindDebouncedDocPersistence } from "./persist";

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
      () => new Promise<boolean>((resolve) => { complete = resolve; }),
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
});
