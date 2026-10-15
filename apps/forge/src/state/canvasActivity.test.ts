// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  beginCanvasPointer,
  canvasActivity,
  endCanvasPointer,
  listenCanvasActivity,
  resetCanvasActivity,
} from "./canvasActivity";

afterEach(() => {
  resetCanvasActivity();
  vi.restoreAllMocks();
});
function release(type: "pointerup" | "pointercancel", pointerId: number) {
  const event = new Event(type);
  Object.defineProperty(event, "pointerId", { value: pointerId });
  window.dispatchEvent(event);
}

describe("canvas presentation activity", () => {
  it("stays active until all touch pointers release, without notifying for duplicate or unrelated IDs", () => {
    const changed = vi.fn();
    const unsubscribe = canvasActivity.subscribe(changed);
    beginCanvasPointer(1);
    beginCanvasPointer(1);
    beginCanvasPointer(2);
    endCanvasPointer(99);
    endCanvasPointer(1);
    expect(canvasActivity.get().active).toBe(true);
    expect(changed).toHaveBeenCalledTimes(1);
    endCanvasPointer(2);
    expect(canvasActivity.get().active).toBe(false);
    expect(changed).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it("receives outside releases and cancellation without ending another held pointer", () => {
    const dispose = listenCanvasActivity();
    beginCanvasPointer(10);
    beginCanvasPointer(20);
    release("pointerup", 10);
    expect(canvasActivity.get().active).toBe(true);
    release("pointercancel", 20);
    expect(canvasActivity.get().active).toBe(false);
    dispose();
  });

  it("clears on blur and hidden pages, and removes listeners and held pointers on unmount", () => {
    const dispose = listenCanvasActivity();
    beginCanvasPointer(3);
    window.dispatchEvent(new Event("blur"));
    expect(canvasActivity.get().active).toBe(false);
    beginCanvasPointer(4);
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(canvasActivity.get().active).toBe(false);
    beginCanvasPointer(5);
    dispose();
    expect(canvasActivity.get().active).toBe(false);
    // After teardown an old window event cannot clear a new owner's activity.
    beginCanvasPointer(6);
    release("pointerup", 6);
    expect(canvasActivity.get().active).toBe(true);
    resetCanvasActivity();
  });
});
