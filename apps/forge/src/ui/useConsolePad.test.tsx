// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useConsolePad } from "./useConsolePad";

let root: Root;
const frames = new Map<number, FrameRequestCallback>();
const buttons = Array.from({ length: 16 }, () => ({ pressed: false }));
const axes = [0, 0];
const gamepad = { index: 0, mapping: "standard", connected: true, buttons, axes };
const pads = vi.fn(() => [null, gamepad]);
const press = vi.fn();
function Console({ send = press, enabled = true }) {
  useConsolePad(send, enabled);
  return <input />;
}
function tick() {
  act(() => {
    const pending = Array.from(frames.values());
    frames.clear();
    for (const run of pending) run(0);
  });
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("navigator", { getGamepads: pads });
  vi.spyOn(document, "hasFocus").mockReturnValue(true);
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++id, callback);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (frame: number) => frames.delete(frame));
  document.body.replaceChildren(document.createElement("div"));
  root = createRoot(document.body.firstElementChild!);
  for (const button of buttons) button.pressed = false;
  axes.fill(0);
  pads.mockClear();
  press.mockClear();
});
afterEach(() => {
  act(() => root.unmount());
  expect(frames.size).toBe(0);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

it("maps D-pad and face button edges only and uses the current callback", () => {
  act(() => root.render(<Console />));
  for (const i of [12, 13, 14, 15, 0, 1]) {
    buttons[i]!.pressed = true;
    tick();
    tick();
    buttons[i]!.pressed = false;
    tick();
  }
  expect(press.mock.calls.flat()).toEqual(["up", "down", "left", "right", "a", "b"]);
  const replacement = vi.fn();
  buttons[0]!.pressed = true;
  tick();
  act(() => root.render(<Console send={replacement} />));
  tick();
  expect(replacement).not.toHaveBeenCalled();
  buttons[1]!.pressed = true;
  tick();
  expect(replacement).toHaveBeenCalledWith("b");
});

it("ignores drift and keeps a diagonal latched until release", () => {
  act(() => root.render(<Console />));
  for (const [x, y] of [
    [0.5, 0],
    [0.8, 0.7],
    [0.42, 0.72],
    [0.61, 0],
    [0, 0],
    [0.8, 0],
    [0, -1],
  ] as const) {
    axes[0] = x;
    axes[1] = y;
    tick();
  }
  expect(press.mock.calls.flat()).toEqual(["right", "right", "up"]);
});

it("sleeps while blurred, on text fields and while disabled without phantom presses", () => {
  act(() => root.render(<Console />));
  window.dispatchEvent(new Event("blur"));
  expect(frames.size).toBe(0);
  buttons[1]!.pressed = true;
  window.dispatchEvent(new Event("focus"));
  tick();
  const field = document.querySelector("input")!;
  field.focus();
  buttons[0]!.pressed = true;
  tick();
  field.blur();
  tick();
  expect(press).not.toHaveBeenCalled();
  buttons[0]!.pressed = false;
  tick();
  buttons[0]!.pressed = true;
  tick();
  expect(press).toHaveBeenCalledTimes(1);
  act(() => root.render(<Console enabled={false} />));
  window.dispatchEvent(new Event("gamepadconnected"));
  expect(frames.size).toBe(0);
});

it("starts on hot plug, ignores unsupported controllers and stops on disconnect", () => {
  pads.mockReturnValueOnce([null, { ...gamepad, mapping: "" }]);
  act(() => root.render(<Console />));
  expect(frames.size).toBe(0);
  buttons[0]!.pressed = true;
  window.dispatchEvent(new Event("gamepadconnected"));
  expect(press).toHaveBeenCalledWith("a");
  pads.mockReturnValueOnce([]);
  tick();
  expect(frames.size).toBe(0);
});

it("handles blocked access and missing browser support", () => {
  pads.mockImplementationOnce(() => {
    throw new Error("Unavailable");
  });
  act(() => root.render(<Console />));
  expect(frames.size).toBe(0);
  act(() => root.render(<Console enabled={false} />));
  vi.stubGlobal("navigator", {});
  act(() => root.render(<Console />));
  expect(frames.size).toBe(0);
});
