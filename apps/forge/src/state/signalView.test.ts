// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});

afterEach(() => vi.restoreAllMocks());

describe("signal presentation preference", () => {
  it("shows signals for a fresh learner without writing a preference on their behalf", async () => {
    const { signalView } = await import("./signalView");
    expect(signalView.get().enabled).toBe(true);
    expect(signalView.get().detail).toBe("contextual");
    expect(localStorage.getItem("forge:signal-view")).toBeNull();
  });

  it("honors an explicit off choice across reloads until the learner turns it on", async () => {
    localStorage.setItem("forge:signal-view", "off");
    const { signalView, toggleSignalView } = await import("./signalView");
    expect(signalView.get().enabled).toBe(false);
    toggleSignalView();
    expect(signalView.get().enabled).toBe(true);
    expect(localStorage.getItem("forge:signal-view")).toBe("on");
    vi.resetModules();
    expect((await import("./signalView")).signalView.get().enabled).toBe(true);
  });

  it("persists an explicit off choice when leaving the default on state", async () => {
    const { signalView, toggleSignalView } = await import("./signalView");
    toggleSignalView();
    expect(signalView.get().enabled).toBe(false);
    expect(localStorage.getItem("forge:signal-view")).toBe("off");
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
    expect(signalView.get().enabled).toBe(true);
    expect(() => toggleSignalView()).not.toThrow();
    expect(signalView.get().enabled).toBe(false);
    toggleSignalView();
    expect(signalView.get().enabled).toBe(true);
  });

  it("persists explicit detail separately and migrates the legacy off preference", async () => {
    localStorage.setItem("forge:signal-view", "off");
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
