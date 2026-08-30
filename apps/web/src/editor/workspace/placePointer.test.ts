import { afterEach, describe, expect, it, vi } from "vitest";
import {
  handlePlacePointerDown,
  type PlaceGestureState,
  type PlacePointerContext,
} from "./placePointer";

function context(overrides: Partial<PlacePointerContext> = {}) {
  const calls: string[] = [];
  const gesture: PlaceGestureState = { lastAt: -200, lockedUntilUp: false };
  const base: PlacePointerContext = {
    event: { shiftKey: false } as PointerEvent,
    world: { x: 4, y: 8 },
    locale: "en",
    placeType: "C-INPUT",
    components: [],
    layerId: "L0",
    armedModule: null,
    otherCircuit: null,
    gesture,
    getComponentsAfter: () => [{ typeId: "C-INPUT" }],
    getMission: () => null,
    dispatchPlace: () => {
      calls.push("place");
      return "component-1";
    },
    choosePlaceType: (typeId) => calls.push(`choose:${typeId}`),
    setPlaceGestureReady: (ready) => calls.push(`ready:${ready}`),
    setSelectedIds: (ids) => calls.push(`selected:${ids.join(",")}`),
    setTool: (tool) => calls.push(`tool:${tool}`),
    setSeededEmpty: (seeded) => calls.push(`seeded:${seeded}`),
    setLastPlaceType: (typeId) => calls.push(`last:${typeId}`),
    setStatus: (message) => calls.push(`status:${message}`),
    trackPlace: (typeId) => calls.push(`track:${typeId}`),
    grantDebugKitAchievement: () => calls.push("debug-kit"),
    refresh: () => calls.push("refresh"),
  };
  return { value: { ...base, ...overrides }, calls, gesture };
}

afterEach(() => vi.useRealTimers());

describe("place pointer controller", () => {
  it("places once, returns to Select, and records the gesture", async () => {
    vi.useFakeTimers();
    const state = context();

    expect(handlePlacePointerDown(state.value)).toBe(true);
    expect(state.calls).toEqual(
      expect.arrayContaining([
        "place",
        "selected:component-1",
        "seeded:true",
        "last:C-INPUT",
        "track:C-INPUT",
        "refresh",
      ]),
    );
    expect(state.gesture.lockedUntilUp).toBe(true);
    expect(handlePlacePointerDown(state.value)).toBe(true);
    expect(state.calls.filter((entry) => entry === "place")).toHaveLength(1);
    await Promise.resolve();
    expect(state.calls).toContain("tool:select");
    expect(state.calls.some((entry) => entry.includes("Select is active"))).toBe(true);
    vi.clearAllTimers();
  });

  it("keeps Place armed only when Shift makes repeat placement explicit", async () => {
    vi.useFakeTimers();
    const state = context({ event: { shiftKey: true } as PointerEvent });

    handlePlacePointerDown(state.value);
    await Promise.resolve();

    expect(state.calls).toContain("selected:");
    expect(state.calls).not.toContain("tool:select");
    expect(state.calls.some((entry) => entry.toLowerCase().includes("shift"))).toBe(true);
    vi.clearAllTimers();
  });

  it("fails closed for a subcircuit when no target circuit exists", () => {
    const state = context({ placeType: "C-SUBCIRCUIT" });
    handlePlacePointerDown(state.value);
    expect(state.calls[0]).toMatch(/status:.*circuit.*child/i);
    expect(state.calls).not.toContain("place");
  });
});
