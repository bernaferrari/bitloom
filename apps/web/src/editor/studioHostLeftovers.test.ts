import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  applyPlaceMinispecExample,
  applyResetAllProgress,
  installStudioDebugHooks,
} from "./studioHostLeftovers";

function leftoverPorts(overrides: Partial<Parameters<typeof applyPlaceMinispecExample>[0]> = {}) {
  const events: string[] = [];
  const ports: Parameters<typeof applyPlaceMinispecExample>[0] = {
    ready: true,
    locale: "en",
    src: "function inv(Bit#(1) a) = ~a;",
    elaborate: () => null,
    elaborateExpr: () => ({ gates: [] }),
    placementFromNetwork: () => ({ components: [{ id: "g1" }], wires: [] }),
    placementFromVectorNetwork: () => ({ components: [{ id: "v1" }], wires: [] }),
    dispatch: () => events.push("dispatch"),
    estimate: () => ({ area: 4, delay: 3 }),
    refresh: () => events.push("refresh"),
    runSim: () => events.push("sim"),
    setStatus: (status) => events.push(status),
    openProps: () => events.push("openProps"),
    ...overrides,
  };
  return { events, ports };
}

describe("studio host leftovers", () => {
  it("does not place a minispec example when the document is not ready", () => {
    const { events, ports } = leftoverPorts({ ready: false });
    applyPlaceMinispecExample(ports);
    expect(events).toEqual([]);
  });

  it("reports minispec fail when elaborate returns null", () => {
    const { events, ports } = leftoverPorts({
      elaborate: () => null,
    });
    applyPlaceMinispecExample(ports);
    expect(events).toEqual([t("status.minispecFail", "en")]);
  });

  it("dispatches a placed minispec and opens props", async () => {
    const { events, ports } = leftoverPorts({
      elaborate: () => ({
        fn: { name: "inv", width: 1 },
        slices: [],
        net: { gates: [{ typeId: "C-NOT" }] },
      }),
      placementFromNetwork: () => ({ components: [{ id: "n1" }, { id: "n2" }], wires: [] }),
      estimate: () => ({ area: 7, delay: 5 }),
    });
    applyPlaceMinispecExample(ports);
    expect(events).toContain("dispatch");
    expect(events).toContain("refresh");
    expect(events).toContain("openProps");
    expect(
      events.some(
        (entry) =>
          entry.includes("inv") &&
          entry.includes("1") &&
          entry.includes("2") &&
          entry.includes("7") &&
          entry.includes("5"),
      ),
    ).toBe(true);
    expect(events).toContain(
      t("status.minispecPlaced", "en")
        .replace("{name}", "inv")
        .replace("{w}", "1")
        .replace("{parts}", "2")
        .replace("{area}", "7")
        .replace("{delay}", "5"),
    );
    await Promise.resolve();
    expect(events).toContain("sim");
  });

  it("does nothing when reset progress is cancelled", () => {
    const events: string[] = [];
    applyResetAllProgress({
      locale: "en",
      confirm: () => false,
      clearKeys: () => events.push("keys"),
      clearCompleted: () => events.push("completed"),
      clearAchievements: () => events.push("achievements"),
      openFirst: () => events.push("openFirst"),
      fallbackFirst: () => events.push("fallback"),
      setStatus: (status) => events.push(status),
      bumpCheck: () => events.push("bump"),
    });
    expect(events).toEqual([]);
  });

  it("clears progress and opens the first mission when confirmed", () => {
    const events: string[] = [];
    applyResetAllProgress({
      locale: "en",
      confirm: () => true,
      clearKeys: () => events.push("keys"),
      clearCompleted: () => events.push("completed"),
      clearAchievements: () => events.push("achievements"),
      openFirst: () => events.push("openFirst"),
      fallbackFirst: () => events.push("fallback"),
      setStatus: (status) => events.push(status),
      bumpCheck: () => events.push("bump"),
    });
    expect(events).toEqual([
      "keys",
      "completed",
      "achievements",
      "openFirst",
      t("status.progressResetFirst", "en"),
      "bump",
    ]);
  });

  it("installs debug hooks and defaults fit pad to 72", () => {
    const pads: Array<number | undefined> = [];
    const board = { ok: true };
    const prevWindow = (globalThis as { window?: unknown }).window;
    const fakeWindow: { __csFit?: (pad?: number) => void; __csDebugBoard?: () => unknown } = {};
    Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
    try {
      installStudioDebugHooks({
        fit: (pad) => pads.push(pad),
        debugBoard: () => board,
      });
      expect(typeof fakeWindow.__csFit).toBe("function");
      expect(fakeWindow.__csDebugBoard).toBeTypeOf("function");
      expect(fakeWindow.__csDebugBoard?.()).toEqual(board);
      fakeWindow.__csFit?.(undefined);
      expect(pads).toEqual([72]);
    } finally {
      if (prevWindow === undefined) {
        Reflect.deleteProperty(globalThis, "window");
      } else {
        Object.defineProperty(globalThis, "window", { configurable: true, value: prevWindow });
      }
    }
  });
});
