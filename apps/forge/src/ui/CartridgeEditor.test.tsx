// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CartridgeEditor } from "./CartridgeEditor";

let host: HTMLDivElement, root: Root;
const onPlay = vi.fn();
const template = ["@..*.....", "...###...", "........*", "...###...", "........."];
function render(initial?: string[]) {
  act(() => root.render(<CartridgeEditor initial={initial} onPlay={onPlay} locale="en" />));
}
function button(selector: string) {
  return host.querySelector<HTMLButtonElement>(selector)!;
}
const cell = (n: number) => button('[data-cell="' + n + '"]');
const play = () => button("[data-cartridge-play]");
function click(el: HTMLButtonElement) {
  act(() => el.click());
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  onPlay.mockClear();
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  localStorage.clear();
  vi.unstubAllGlobals();
});

it("preserves a shared level until edited, moves the unique start, and undoes reset", () => {
  const rows = ["@.......*", ".........", ".........", ".........", "........."];
  render(rows);
  click(button('[data-paint="@"]'));
  click(cell(4));
  expect(cell(0).dataset.tile).toBe(".");
  expect(cell(4).dataset.tile).toBe("@");
  click(play());
  expect(onPlay).toHaveBeenCalledWith(["....@...*", ...rows.slice(1)]);
  click(button("[data-cartridge-actions] button:nth-child(2)"));
  expect(cell(0).dataset.tile).toBe("@");
  click(button('[aria-label="Undo"]'));
  expect(cell(4).dataset.tile).toBe("@");
  expect(rows[0]).toBe("@.......*");
});

it("checks reachability, saves unfinished drafts and blocks unsolvable starts", () => {
  render();
  click(button('[data-paint="#"]'));
  click(cell(1));
  click(cell(9));
  expect(play().disabled).toBe(true);
  expect(host.textContent).toContain("one run");
  click(play());
  expect(onPlay).not.toHaveBeenCalled();
  act(() => root.render(null));
  render();
  expect(cell(9).dataset.tile).toBe("#");
  expect(play().disabled).toBe(true);
  click(button("[data-cartridge-actions] button:nth-child(2)"));
  click(play());
  expect(onPlay).toHaveBeenCalledWith(template);
});

it("keeps the grid to one tab stop and supports arrows and deletion", () => {
  render(template);
  const press = (i: number, key: string) =>
    act(() => {
      cell(i).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    });
  act(() => cell(0).focus());
  press(0, "ArrowDown");
  expect(document.activeElement).toBe(cell(9));
  press(9, "ArrowLeft");
  expect(document.activeElement).toBe(cell(9));
  press(9, "ArrowUp");
  expect(host.querySelectorAll('[data-cell][tabindex="0"]')).toHaveLength(1);
  press(0, "Delete");
  expect(play().disabled).toBe(true);
  expect(host.textContent).toContain("Place one start");
});

it("blocks boards without charges and boards with too many charges", () => {
  render(["@........", ".........", ".........", ".........", "........."]);
  expect(play().disabled).toBe(true);
  for (let i = 1; i <= 9; i++) click(cell(i));
  expect(play().disabled).toBe(true);
  click(cell(9));
  expect(play().disabled).toBe(false);
});
