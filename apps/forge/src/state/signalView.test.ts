// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const KEY = "forge:signal-view-v2";

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});

afterEach(() => vi.restoreAllMocks());

describe("signal presentation preference", () => {
  it("starts with wire colour alone and writes nothing on the learner's behalf", async () => {
    const { signalView } = await import("./signalView");
    expect(signalView.get().enabled).toBe(false);
    expect(signalView.get().detail).toBe("contextual");
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("ignores the old always-on default so value labels become an explicit choice", async () => {
    localStorage.setItem("forge:signal-view", "on");
    const { signalView } = await import("./signalView");
    expect(signalView.get().enabled).toBe(false);
  });

  it("remembers an explicit on choice across reloads until it is turned off", async () => {
    const { signalView, toggleSignalView } = await import("./signalView");
    toggleSignalView();
    expect(signalView.get().enabled).toBe(true);
    expect(localStorage.getItem(KEY)).toBe("on");
    vi.resetModules();
    expect((await import("./signalView")).signalView.get().enabled).toBe(true);
    (await import("./signalView")).toggleSignalView();
    vi.resetModules();
    expect((await import("./signalView")).signalView.get().enabled).toBe(false);
  });

  it("keeps the live toggle usable when browser storage is unavailable", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("Storage blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage blocked");
    });
    const { signalView, toggleSignalView } = await import("./signalView");
    expect(signalView.get().enabled).toBe(false);
    expect(() => toggleSignalView()).not.toThrow();
    expect(signalView.get().enabled).toBe(true);
    toggleSignalView();
    expect(signalView.get().enabled).toBe(false);
  });

  it("persists explicit detail separately from whether labels are shown", async () => {
    const { signalView, setSignalDetail } = await import("./signalView");
    expect(signalView.get()).toEqual({ enabled: false, detail: "contextual" });
    setSignalDetail("all");
    expect(signalView.get()).toEqual({ enabled: true, detail: "all" });
    setSignalDetail("hidden");
    expect(signalView.get()).toEqual({ enabled: false, detail: "all" });
    vi.resetModules();
    expect((await import("./signalView")).signalView.get()).toEqual({ enabled: false, detail: "all" });
  });
});
