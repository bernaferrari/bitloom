import { describe, expect, it } from "vitest";
import {
  installStudioWindowListeners,
  resolveArmedFoundryModule,
  resolveCanvasDblClick,
  resolveEscapeAction,
  resolveHelpAction,
  shouldNudgeDemandAfterClear,
} from "./studioWindowKeys";

describe("studio window keys / dblclick / arm", () => {
  it("classifies Escape and ? help", () => {
    expect(
      resolveEscapeAction({
        key: "a",
        target: null,
        settingsOpen: false,
        moreOpen: false,
        paused: false,
      }),
    ).toBe("ignore");
    expect(
      resolveEscapeAction({
        key: "Escape",
        target: null,
        settingsOpen: true,
        moreOpen: false,
        paused: false,
      }),
    ).toBe("close-settings");
    expect(
      resolveEscapeAction({
        key: "Escape",
        target: null,
        settingsOpen: false,
        moreOpen: true,
        paused: false,
      }),
    ).toBe("close-more");
    expect(
      resolveEscapeAction({
        key: "Escape",
        target: null,
        settingsOpen: false,
        moreOpen: false,
        paused: true,
      }),
    ).toBe("unpause");
    expect(
      resolveEscapeAction({
        key: "Escape",
        target: null,
        settingsOpen: false,
        moreOpen: false,
        paused: false,
      }),
    ).toBe("pause");
    expect(
      resolveHelpAction({
        key: "?",
        shiftKey: false,
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        target: null,
      }),
    ).toBe(true);
    expect(
      resolveHelpAction({
        key: "?",
        shiftKey: false,
        metaKey: true,
        ctrlKey: false,
        altKey: false,
        target: null,
      }),
    ).toBe(false);
  });

  it("routes canvas double-click and foundry arm/nudge", () => {
    expect(resolveCanvasDblClick({ tool: "wire", hitId: "c1" })).toBe("ignore");
    expect(resolveCanvasDblClick({ tool: "select", hitId: null })).toBe("fit");
    expect(
      resolveCanvasDblClick({
        tool: "select",
        hitId: "c1",
        typeId: "C-SUBCIRCUIT",
        refCircuitId: "child",
      }),
    ).toBe("enter-module");
    expect(resolveCanvasDblClick({ tool: "select", hitId: "c1", typeId: "C-NOT" })).toBe(
      "open-cmos",
    );
    expect(resolveCanvasDblClick({ tool: "select", hitId: "c1", typeId: "C-INPUT" })).toBe(
      "open-props",
    );
    expect(resolveArmedFoundryModule([{ id: "m1", ref: "child", name: "ALU" }], "latest")).toEqual({
      id: "m1",
      ref: "child",
      name: "ALU",
    });
    expect(resolveArmedFoundryModule([], "latest")).toBeNull();
    expect(shouldNudgeDemandAfterClear(false, 1)).toBe(true);
    expect(shouldNudgeDemandAfterClear(true, 1)).toBe(false);
    expect(shouldNudgeDemandAfterClear(false, 2)).toBe(false);
  });

  it("registers Escape, help, and gamepad listeners and removes them", () => {
    type Call = { type: string; fn: EventListenerOrEventListenerObject; capture: boolean };
    const added: Call[] = [];
    const removed: Call[] = [];
    const prevWindow = (globalThis as { window?: unknown }).window;
    const prevNavigator = (globalThis as { navigator?: unknown }).navigator;
    const fakeWindow = {
      addEventListener(
        type: string,
        fn: EventListenerOrEventListenerObject,
        opts?: boolean | AddEventListenerOptions,
      ) {
        added.push({ type, fn, capture: typeof opts === "boolean" ? opts : !!opts?.capture });
      },
      removeEventListener(
        type: string,
        fn: EventListenerOrEventListenerObject,
        opts?: boolean | AddEventListenerOptions,
      ) {
        removed.push({ type, fn, capture: typeof opts === "boolean" ? opts : !!opts?.capture });
      },
    };
    Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { getGamepads: () => [{ id: "pad" }] },
    });
    const gamepad: boolean[] = [];
    const events: string[] = [];
    try {
      const dispose = installStudioWindowListeners({
        setGamepadConnected: (value) => gamepad.push(value),
        settingsOpen: () => true,
        moreOpen: () => false,
        paused: () => false,
        setSettingsOpen: (value) => events.push(`settings:${value}`),
        setMoreOpen: (value) => events.push(`more:${value}`),
        setPaused: (value) => events.push(`paused:${value}`),
        setQuitConfirm: (value) => events.push(`quit:${value}`),
        onPause: () => events.push("pause"),
        onHelp: () => events.push("help"),
      });
      expect(gamepad).toEqual([true]);
      expect(added.map((call) => [call.type, call.capture])).toEqual([
        ["gamepadconnected", false],
        ["gamepaddisconnected", false],
        ["keydown", false],
        ["keydown", false],
      ]);
      const connected = added.find((call) => call.type === "gamepadconnected")!.fn;
      const disconnected = added.find((call) => call.type === "gamepaddisconnected")!.fn;
      const keyHandlers = added.filter((call) => call.type === "keydown").map((call) => call.fn);
      const invoke = (handler: EventListenerOrEventListenerObject, event: object) => {
        if (typeof handler === "function") handler(event as Event);
      };
      invoke(connected, { type: "gamepadconnected" });
      expect(gamepad.at(-1)).toBe(true);
      invoke(disconnected, { type: "gamepaddisconnected" });
      expect(gamepad.at(-1)).toBe(true);
      invoke(keyHandlers[0]!, { key: "Escape", target: null, preventDefault() {} });
      invoke(keyHandlers[1]!, {
        key: "?",
        shiftKey: false,
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        target: null,
        preventDefault() {},
      });
      expect(events).toEqual(["settings:false", "help"]);
      for (const owned of [{ defaultPrevented: true }, { isComposing: true }, { repeat: true }]) {
        invoke(keyHandlers[0]!, { key: "Escape", target: null, ...owned, preventDefault() {} });
        invoke(keyHandlers[1]!, { key: "?", target: null, ...owned, preventDefault() {} });
      }
      expect(events).toEqual(["settings:false", "help"]);
      dispose();
      expect(removed).toEqual(added);
    } finally {
      if (prevWindow === undefined) Reflect.deleteProperty(globalThis, "window");
      else Object.defineProperty(globalThis, "window", { configurable: true, value: prevWindow });
      if (prevNavigator === undefined) Reflect.deleteProperty(globalThis, "navigator");
      else
        Object.defineProperty(globalThis, "navigator", {
          configurable: true,
          value: prevNavigator,
        });
    }
  });
});
