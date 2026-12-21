// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PixelRun } from "./PixelRun";

let root: Root, host: HTMLDivElement;
const invert = vi.fn((b: 0 | 1) => (b === 1 ? (0 as const) : (1 as const)));
const win = vi.fn();
const hud = () => host.querySelector("[data-pixel-hud]")!.textContent;
const tip = () => host.querySelector("[data-pixel-tip]")!.textContent;
let seq = 0;
function press(key = "", opts: Partial<Parameters<typeof PixelRun>[0]> = {}) {
  act(() =>
    root.render(
      <PixelRun locale="en" input={{ key, seq: seq++ }} invert={invert} onWin={win} {...opts} />,
    ),
  );
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div");
  root = createRoot(host);
  localStorage.clear();
  invert.mockClear();
  win.mockClear();
});
afterEach(() => {
  act(() => root.unmount());
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("demonstrates an installed inverter, records its board once then resumes board one", () => {
  press();
  expect(hud()).toContain("4/8");
  expect(tip()).toContain("Your NOT opens 0");
  press("right");
  expect(host.querySelectorAll("[data-charge]")).toHaveLength(3);
  press("b");
  press("a");
  expect(tip()).toContain("1 → Your NOT → 0");
  expect(host.querySelector('[data-pixel-gate="0"]')?.getAttribute("data-open")).toBe("true");
  press("right");
  press("down");
  press("a");
  press("left");
  expect(invert.mock.calls).toEqual([[1], [0]]);
  expect(win.mock.calls).toEqual([[4]]);
  expect(host.textContent).toContain("Best 5");
  press("a");
  expect(hud()).toContain("1/8");
  expect(JSON.parse(localStorage.getItem("forge:pixel-run:1")!)[3]).toBe(5);
});
it("keeps the stock path and custom maps independent of the inverter shortcut", () => {
  press("", { invert: undefined });
  expect(hud()).toContain("1/8");
  const customBoard = ["@..*.....", ".........", ".........", ".........", "........."];
  press("", { customBoard });
  expect(hud()).toContain("1/1");
  press("right", { customBoard });
  expect(host.textContent).toContain("All clear!");
  expect(win).not.toHaveBeenCalled();
  expect(localStorage.getItem("forge:pixel-run:1")).toBeNull();
});

it("does not score a CPU replay or alter the active manual game", () => {
  press();
  press("a");
  press("", { replay: { board: 0, keys: ["right", "down"] } });
  expect(host.textContent).toContain("CPU");
  expect(win).not.toHaveBeenCalled();
  expect(localStorage.getItem("forge:pixel-run:1")).toBeNull();
  press("");
  expect(hud()).toContain("4/8");
  expect(hud()).toContain("A = 0");
});

it("skips previously solved gates when the first three training boards are done", () => {
  localStorage.setItem("forge:pixel-run:1", JSON.stringify([2, 5, 0, 5, 0, 0, 0, 0]));
  press();
  expect(hud()).toContain("3/8");
  for (const key of ["up", "right", "up", "left", "right", "down"]) press(key);
  expect(win).toHaveBeenCalledWith(3);
  press("a");
  expect(hud()).toContain("5/8");
  expect(JSON.parse(localStorage.getItem("forge:pixel-run:1")!).slice(0, 4)).toEqual([2, 5, 6, 5]);
});
