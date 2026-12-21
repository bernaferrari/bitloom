// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { editor } from "../state/editor";
import { PRESETS } from "../isa/spec";
import { saveIsa } from "../isa/persist";
import { MiniBetaLab } from "./Lab";
import { LANGUAGE_PUZZLE } from "./language";
import { programStates, saveProgramStars } from "./progress";
import { notifyProgress } from "../ui/Objectives";
import { PUZZLES } from "./puzzles";

describe("programs open one after another", () => {
  const ids = ["a", "b", "c", "d"];
  it("never skips ahead, even when the map has opened later ones", () => {
    // the map opened 1, 3 and 4 (their chapters are done) but 2 waits for something else
    const map = (id: string) => id !== "b";
    expect(programStates(ids, {}, map)).toEqual(["open", "locked", "locked", "locked"]);
    expect(programStates(ids, { a: 2 }, map)).toEqual(["done", "locked", "locked", "locked"]);
    expect(programStates(ids, { a: 2 }, () => true)).toEqual(["done", "open", "locked", "locked"]);
    expect(programStates(ids, { a: 1, b: 3, c: 3 }, () => true)).toEqual(["done", "done", "done", "open"]);
  });
  it("keeps a solved program open even if the map changes", () => {
    expect(programStates(ids, { c: 1 }, () => false)).toEqual(["locked", "locked", "done", "locked"]);
  });
});

let root: Root, host: HTMLDivElement;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  localStorage.clear();
  editor.set({ locale: "en", sound: false });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const click = (label: string) => {
  const b = [...host.querySelectorAll("button")].find((x) => x.textContent?.trim() === label)!;
  expect(b, label).toBeTruthy();
  act(() => b.click());
};
const runToEnd = () => {
  click("Run");
  for (let i = 0; i < 40; i++) act(() => void vi.advanceTimersByTime(150));
};

describe("Run grades the program", () => {
  it("a Run that passes every test marks the program solved (no separate Check)", () => {
    const echo = PUZZLES[0]!;
    localStorage.setItem(`forge:cpu8:${echo.id}`, echo.reference);
    const solved = vi.fn();
    act(() => root.render(<MiniBetaLab puzzle={echo} onSolved={solved} />));
    runToEnd();
    expect(solved).toHaveBeenCalledTimes(1);
    expect(solved.mock.calls[0]![1]).toBe(3);
    expect(host.textContent).toContain("Passes every test");
    expect(host.textContent).toContain("reference solution 3");
  });

  it("a Run of a wrong program reports the failing tests and solves nothing", () => {
    const add = PUZZLES[1]!;
    localStorage.setItem(`forge:cpu8:${add.id}`, "IN(R0)\nOUT(R0)\nHALT()");
    const solved = vi.fn();
    act(() => root.render(<MiniBetaLab puzzle={add} onSolved={solved} />));
    runToEnd();
    expect(solved).not.toHaveBeenCalled();
    expect(host.textContent).toContain("3 of 3 tests fail");
  });

  it("leaves the next step to the lab after completing Echo", () => {
    editor.set({ screen: "programs", toasts: [] });
    notifyProgress();
    saveProgramStars("echo", 3);
    notifyProgress();
    vi.advanceTimersByTime(2700);
    expect(editor.get().toasts).toEqual([]);
    editor.set({ screen: "home" });
  });

  it("rejects inline doubling even if an unused helper exists", () => {
    const puzzle = PUZZLES.find((p) => p.id === "double-call")!;
    const inline = puzzle.reference.replace("BR(double, R2)", "ADD(R0, R0, R0)");
    localStorage.setItem(`forge:cpu8:${puzzle.id}`, inline);
    const solved = vi.fn();
    act(() => root.render(<MiniBetaLab puzzle={puzzle} onSolved={solved} />));
    click("Check all tests");
    expect(solved).not.toHaveBeenCalled();
    expect(host.textContent).toContain("1 of 2 tests fail");
    expect(host.textContent).toContain("Double each number in a helper");
  });

  it("your own language: passes only once the language is really yours", () => {
    const src = "IN R0\nloop: OUT R0\nADDC R0, -1, R0\nBNE R0, loop\nHALT";
    localStorage.setItem(`forge:cpu8:${LANGUAGE_PUZZLE.id}:isa`, src);
    saveIsa("minibeta", PRESETS.minibeta());
    const solved = vi.fn();
    act(() => root.render(<MiniBetaLab puzzle={LANGUAGE_PUZZLE} onSolved={solved} own />));
    runToEnd();
    expect(solved).not.toHaveBeenCalled();
    expect(host.textContent).toContain("still the Mini-Beta's own language");

    // rename one instruction: the same bits, your words
    const mine = PRESETS.minibeta();
    mine.ops.find((o) => o.name === "BNE" && o.operands.length === 2)!.name = "AGAIN";
    act(() => saveIsa("minibeta", mine));
    localStorage.setItem(`forge:cpu8:${LANGUAGE_PUZZLE.id}:isa`, src.replace("BNE", "AGAIN"));
    act(() => root.unmount());
    root = createRoot(host);
    act(() => root.render(<MiniBetaLab puzzle={LANGUAGE_PUZZLE} onSolved={solved} own />));
    runToEnd();
    expect(solved).toHaveBeenCalledTimes(1);
  });
});
