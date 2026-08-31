import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot } from "solid-js";
import { CLEAR_AUTO_ADVANCE_MS } from "../lib/clearAdvance";
import { createStudioClearAdvanceActions, defaultStayOnClear } from "./studioClearAdvance";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createStudioClearAdvanceActions", () => {
  it("keeps the completion visible by default and respects an explicit auto-advance choice", () => {
    expect(defaultStayOnClear(null)).toBe(true);
    expect(defaultStayOnClear({ getItem: () => null })).toBe(true);
    expect(defaultStayOnClear({ getItem: () => "1" })).toBe(true);
    expect(defaultStayOnClear({ getItem: () => "0" })).toBe(false);
  });

  it("runs the deferred open and clears the toast", () => {
    const setClearedToast = vi.fn();
    const openDeferred = vi.fn();
    createRoot((dispose) => {
      const actions = createStudioClearAdvanceActions({
        clearedToast: () => null,
        setClearedToast,
        stayOnClear: () => false,
        openDeferred,
      });
      actions.runClearAdvance("sf.and");
      expect(openDeferred).toHaveBeenCalledWith("sf.and", { forceSeed: true });
      expect(setClearedToast).toHaveBeenCalledWith(null);
      dispose();
    });
  });

  it("never arms the countdown while stay-on-clear is set", () => {
    createRoot((dispose) => {
      const actions = createStudioClearAdvanceActions({
        clearedToast: () => ({ nextId: "sf.and" }) as never,
        setClearedToast: vi.fn(),
        stayOnClear: () => true,
        openDeferred: vi.fn(),
      });
      actions.startClearAdvance("sf.and");
      expect(actions.clearAdvanceLeft()).toBe(0);
      vi.advanceTimersByTime(CLEAR_AUTO_ADVANCE_MS + 400);
      expect(actions.clearAdvanceLeft()).toBe(0);
      dispose();
    });
  });

  it("counts down and auto-advances to the next lab", () => {
    const openDeferred = vi.fn();
    let toast: { nextId: string | null } | null = { nextId: "sf.or" };
    createRoot((dispose) => {
      const actions = createStudioClearAdvanceActions({
        clearedToast: () => toast as never,
        setClearedToast: (_next) => {
          toast = null;
        },
        stayOnClear: () => false,
        openDeferred,
      });
      actions.startClearAdvance("sf.or");
      expect(actions.clearAdvanceLeft()).toBe(Math.ceil(CLEAR_AUTO_ADVANCE_MS / 1000));
      vi.advanceTimersByTime(CLEAR_AUTO_ADVANCE_MS + 400);
      expect(openDeferred).toHaveBeenCalledWith("sf.or", { forceSeed: true });
      expect(toast).toBeNull();
      expect(actions.clearAdvanceLeft()).toBe(0);
      dispose();
    });
  });

  it("clearClearAdvance stops an armed countdown", () => {
    const openDeferred = vi.fn();
    createRoot((dispose) => {
      const actions = createStudioClearAdvanceActions({
        clearedToast: () => null,
        setClearedToast: vi.fn(),
        stayOnClear: () => false,
        openDeferred,
      });
      actions.startClearAdvance("sf.and");
      actions.clearClearAdvance();
      vi.advanceTimersByTime(CLEAR_AUTO_ADVANCE_MS + 400);
      expect(openDeferred).not.toHaveBeenCalled();
      expect(actions.clearAdvanceLeft()).toBe(0);
      dispose();
    });
  });
});
