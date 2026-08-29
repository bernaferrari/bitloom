import { describe, expect, it } from "vitest";
import {
  createDocumentRefreshScheduler,
  createStudioDocumentRuntime,
  createUndoReset,
} from "./studioDocumentRuntime";

describe("studio document runtime", () => {
  it("resets undo when binding is missing", () => {
    const destroyed: string[] = [];
    const stack = createUndoReset((binding) => ({
      destroy() {
        destroyed.push(String(binding));
      },
    }));
    stack.reset("doc");
    expect(stack.undo).toBeDefined();
    stack.reset(null);
    expect(stack.undo).toBeUndefined();
    expect(destroyed).toEqual(["doc"]);
  });

  it("coalesces refresh until raf fires", () => {
    const queued: Array<() => void> = [];
    let refreshCount = 0;
    const scheduler = createDocumentRefreshScheduler(
      () => {
        refreshCount += 1;
      },
      (cb) => {
        queued.push(cb);
        return queued.length;
      },
    );
    scheduler.schedule();
    scheduler.schedule();
    expect(queued).toHaveLength(1);
    expect(refreshCount).toBe(0);
    queued[0]?.();
    expect(refreshCount).toBe(1);
  });

  it("calls onMount disposer", () => {
    const events: string[] = [];
    const canvas = {} as HTMLCanvasElement;
    const runtime = createStudioDocumentRuntime({
      createUndo: () => ({
        destroy() {
          events.push("undo");
        },
      }),
      refresh: () => events.push("refresh"),
      raf: (cb) => {
        cb();
        return 1;
      },
      runOnMount: (el) => {
        events.push(el === canvas ? "mount" : "wrong");
        return () => events.push("dispose");
      },
    });
    runtime.setCanvasEl(canvas);
    runtime.mount();
    runtime.dispose();
    expect(events).toEqual(["mount", "dispose"]);
  });
});
