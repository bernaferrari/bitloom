// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../model/types";
import { activeCircuit, editor, emptyProject } from "../state/editor";
import { LeftPanel } from "./LeftPanel";
import { QuickAdd } from "./QuickAdd";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;
let project: Project;
const scrollIntoView = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");

beforeEach(() => {
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
  project = emptyProject("Keyboard circuit");
  project.circuits[project.main]!.parts = [
    { id: "s", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "Input A" },
  ];
  editor.set({
    project,
    active: project.main,
    locale: "en",
    selection: [],
    sound: false,
    placing: null,
    quickAdd: null,
    leftTab: "parts",
    past: [],
    future: [],
  });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  if (scrollIntoView) Object.defineProperty(Element.prototype, "scrollIntoView", scrollIntoView);
  else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

function key(el: Element, name: string) {
  act(() =>
    el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true })),
  );
}

function type(el: HTMLInputElement, value: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

function openQuickAdd() {
  const trigger = document.createElement("button");
  trigger.textContent = "Add part";
  document.body.prepend(trigger);
  trigger.focus();
  act(() => root.render(<QuickAdd />));
  act(() => editor.set({ quickAdd: { sx: 120, sy: 100, wx: 12, wy: 10 } }));
  return { trigger, input: host.querySelector<HTMLInputElement>('[role="combobox"]')! };
}

describe("parts panel keyboard workflows", () => {
  it("retains the search and category while visiting Layers without starting placement", () => {
    act(() => root.render(<LeftPanel />));
    const input = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    const category = host.querySelector<HTMLSelectElement>('[aria-label="Filter parts by category"]')!;
    act(() => { category.value = "memory"; category.dispatchEvent(new Event("change", { bubbles: true })); });
    type(input, "flip");
    const body = host.querySelector<HTMLElement>(".cs-part-catalog")!;
    body.scrollTop = 160;
    const tabs = host.querySelectorAll<HTMLButtonElement>('.panel-tabs [role="tab"]');
    act(() => tabs[1]!.click());
    act(() => tabs[0]!.click());
    expect(host.querySelector('[role="searchbox"]')).toBe(input);
    expect(input.value).toBe("flip");
    expect(category.value).toBe("memory");
    expect(body.scrollTop).toBe(160);
    expect(editor.get().placing).toBeNull();
    expect(editor.get().past).toEqual([]);
  });
  it("links tabs to panels, moves focus with arrow keys, and makes layers native controls", () => {
    act(() => root.render(<LeftPanel />));
    const parts = host.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')!;
    parts.focus();
    key(parts, "ArrowRight");
    const layers = host.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')!;
    expect(layers.textContent).toBe("Layers");
    expect(document.activeElement).toBe(layers);
    expect(layers.tabIndex).toBe(0);
    expect(parts.tabIndex).toBe(-1);
    expect(
      document
        .getElementById(layers.getAttribute("aria-controls")!)
        ?.getAttribute("aria-labelledby"),
    ).toBe(layers.id);
    const circuit = host.querySelector<HTMLButtonElement>('.layer[aria-current="true"]')!;
    expect(circuit.tagName).toBe("BUTTON");
    const layer = host.querySelector<HTMLButtonElement>('.layer[aria-pressed="false"]')!;
    act(() => layer.click());
    expect(editor.get().selection).toEqual(["s"]);
    expect(layer.getAttribute("aria-pressed")).toBe("true");
    key(layers, "Home");
    expect(document.activeElement).toBe(parts);
    expect(host.querySelector('[role="searchbox"]')).not.toBeNull();
  });

  it("finds a part, focuses its native placement action, and toggles placement without inserting", () => {
    act(() => root.render(<LeftPanel />));
    const search = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    expect(search.getAttribute("aria-label")).toBe("Search parts…");
    type(search, "NAND");
    key(search, "ArrowDown");
    const part = host.querySelector<HTMLButtonElement>(".part-card-place")!;
    expect(document.activeElement).toBe(part);
    expect(part.getAttribute("aria-label")).toBe("NAND");
    act(() => part.click());
    expect(editor.get().placing?.kind).toBe("nand");
    expect(part.getAttribute("aria-pressed")).toBe("true");
    expect(activeCircuit().parts).toHaveLength(1);
    act(() => part.click());
    expect(editor.get().placing).toBeNull();
    search.focus();
    key(search, "Escape");
    expect(search.value).toBe("");
    expect(document.activeElement).toBe(search);
  });

  it("explains unmatched search results and clears the query without losing search focus", () => {
    act(() => root.render(<LeftPanel />));
    const search = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    type(search, "definitely-no-such-part");
    expect(host.querySelector('[role="status"]')?.textContent).toContain("No parts match");
    const clear = host.querySelector<HTMLButtonElement>('[aria-label="Clear search"]')!;
    act(() => clear.click());
    expect(search.value).toBe("");
    expect(document.activeElement).toBe(search);
    expect(host.querySelectorAll(".part-card-place").length).toBeGreaterThan(0);
  });

  it("keeps opening a chip separate from placing the chip", () => {
    const chip = { id: "child", name: "Named chip", parts: [], wires: [], notes: [], isChip: true };
    editor.set({ project: { ...project, circuits: { ...project.circuits, child: chip } } });
    act(() => root.render(<LeftPanel />));
    const edit = host.querySelector<HTMLButtonElement>('[aria-label="Open chip: Named chip"]')!;
    expect(edit.closest(".part-card-place")).toBeNull();
    act(() => edit.click());
    expect(editor.get().active).toBe("child");
    expect(editor.get().placing).toBeNull();
    expect(activeCircuit().parts).toHaveLength(0);
  });

  it("filters a category, retains full names, and searches outside a filter on request", () => {
    act(() => root.render(<LeftPanel />));
    const filter = host.querySelector<HTMLSelectElement>('[aria-label="Filter parts by category"]')!;
    act(() => { filter.value = "memory"; filter.dispatchEvent(new Event("change", { bubbles: true })); });
    expect([...host.querySelectorAll(".cs-part-card-name")].some((node) => node.textContent === "RAM")).toBe(true);
    const search = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    type(search, "nand gate");
    expect(host.querySelectorAll(".part-card-place")).toHaveLength(0);
    act(() => host.querySelector<HTMLButtonElement>(".cs-part-catalog-reset")!.click());
    expect(host.querySelector(".part-card-place")?.getAttribute("aria-label")).toBe("NAND");
    expect(search.value).toBe("nand gate");
    expect(document.activeElement).toBe(search);
  });

  it("navigates results with arrows and returns to search without inserting a component", () => {
    act(() => root.render(<LeftPanel />));
    const search = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    key(search, "ArrowDown");
    const first = document.activeElement!;
    key(first, "ArrowDown");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Light");
    key(document.activeElement!, "ArrowUp");
    expect(document.activeElement).toBe(first);
    key(first, "ArrowUp");
    expect(document.activeElement).toBe(search);
    expect(activeCircuit().parts).toHaveLength(1);
    type(search, "number");
    key(search, "Enter");
    expect(editor.get().placing?.kind).toBe("number");
    expect(activeCircuit().parts).toHaveLength(1);
  });

  it("reveals matches hidden by a category without clearing the query or starting placement", () => {
    act(() => root.render(<LeftPanel />));
    const before = editor.get().project;
    const filter = host.querySelector<HTMLSelectElement>('[aria-label="Filter parts by category"]')!;
    act(() => { filter.value = "memory"; filter.dispatchEvent(new Event("change", { bubbles: true })); });
    const search = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    type(search, "in");
    const limited = host.querySelectorAll(".part-card-place").length;
    expect(limited).toBeGreaterThan(0);
    const otherMatches = host.querySelector<HTMLButtonElement>(".cs-part-catalog-more")!;
    expect(otherMatches.textContent).toMatch(/\d+ more in other categories/);
    act(() => otherMatches.click());
    expect(filter.value).toBe("all");
    expect(search.value).toBe("in");
    expect(document.activeElement).toBe(search);
    expect(host.querySelectorAll(".part-card-place").length).toBeGreaterThan(limited);
    expect(editor.get().placing).toBeNull();
    expect(editor.get().project).toBe(before);
    expect(editor.get().past).toEqual([]);
  });

  it("offers a clear route back to the full catalog when no category contains the query", () => {
    act(() => root.render(<LeftPanel />));
    const filter = host.querySelector<HTMLSelectElement>('[aria-label="Filter parts by category"]')!;
    act(() => { filter.value = "memory"; filter.dispatchEvent(new Event("change", { bubbles: true })); });
    const search = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    type(search, "no-such-component");
    const browse = host.querySelector<HTMLButtonElement>(".cs-part-catalog-reset")!;
    expect(browse.textContent).toBe("Browse all parts");
    act(() => browse.click());
    expect(search.value).toBe("");
    expect(filter.value).toBe("all");
    expect(document.activeElement).toBe(search);
    expect(host.querySelectorAll(".part-card-place").length).toBeGreaterThan(12);
    expect(editor.get().placing).toBeNull();
  });

  it("resets catalog scroll when a new query is entered", () => {
    act(() => root.render(<LeftPanel />));
    const body = host.querySelector<HTMLElement>(".cs-part-catalog")!;
    body.scrollTop = 500;
    type(host.querySelector<HTMLInputElement>('[role="searchbox"]')!, "NAND");
    expect(body.scrollTop).toBe(0);
  });

  it("keeps exact matches first across categories and places the displayed first result on Enter", () => {
    act(() => root.render(<LeftPanel />));
    const search = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    type(search, "or");
    const results = [...host.querySelectorAll<HTMLButtonElement>(".part-card-place")];
    expect(results.length).toBeGreaterThan(1);
    expect(results[0]?.getAttribute("aria-label")).toBe("OR");
    expect(host.querySelectorAll(".cat")).toHaveLength(1);
    key(search, "Enter");
    expect(editor.get().placing?.kind).toBe("or");
    expect(document.activeElement).toBe(results[0]);
    expect(activeCircuit().parts).toHaveLength(1);
  });
});

describe("quick add keyboard workflows", () => {
  const option = (name: string) => host.querySelector<HTMLElement>(`[role="option"][aria-label="${name}"]`)!;
  const pointer = (target: Element, x: number, y: number, movement = 0) => {
    const event = new MouseEvent("pointermove", { bubbles: true, clientX: x, clientY: y });
    Object.defineProperties(event, { pointerType: { value: "mouse" }, movementX: { value: movement }, movementY: { value: movement } });
    act(() => target.dispatchEvent(event));
  };
  it("uses the same functional search as the catalog and adds only after the explicit Enter action", () => {
    act(() => root.render(<LeftPanel />));
    const search = host.querySelector<HTMLInputElement>('[role="searchbox"]')!;
    type(search, "data selector");
    expect(host.querySelector(".part-card-place")?.getAttribute("aria-label")).toBe("Multiplexer");
    expect(editor.get().placing).toBeNull();
    expect(editor.get().past).toEqual([]);
    const { input } = openQuickAdd();
    type(input, "exclusive or");
    expect(option("XOR").getAttribute("aria-selected")).toBe("true");
    expect(activeCircuit().parts).toHaveLength(1);
    expect(editor.get().past).toEqual([]);
    key(input, "Enter");
    expect(activeCircuit().parts.map((part) => part.kind)).toEqual(["switch", "xor"]);
    expect(editor.get().past).toHaveLength(1);
  });

  it("keeps keyboard search and arrows authoritative until the pointer actually moves", () => {
    const { input } = openQuickAdd();
    pointer(option("Light"), 40, 40, 10);
    expect(option("Light").getAttribute("aria-selected")).toBe("true");
    type(input, "and");
    pointer(option("NAND"), 40, 40);
    expect(option("AND").getAttribute("aria-selected")).toBe("true");
    key(input, "ArrowDown");
    pointer(option("AND"), 40, 40);
    expect(option("NAND").getAttribute("aria-selected")).toBe("true");
    key(input, "ArrowUp");
    key(input, "Enter");
    expect(activeCircuit().parts.at(-1)?.kind).toBe("and");
  });

  it("forgets the prior popup pointer position on reopen before a zero-motion event", () => {
    const { input } = openQuickAdd();
    type(input, "and");
    pointer(option("NAND"), 40, 40, 10);
    key(input, "Escape");
    act(() => editor.set({ quickAdd: { sx: 100, sy: 80, wx: 12, wy: 10 } }));
    const reopened = host.querySelector<HTMLInputElement>('[role="combobox"]')!;
    type(reopened, "and");
    pointer(option("NAND"), 90, 80);
    expect(option("AND").getAttribute("aria-selected")).toBe("true");
    expect(editor.get().past).toEqual([]);
  });

  it("lets an IME commit search text before Enter can place a part", () => {
    const { input } = openQuickAdd();
    type(input, "nand");
    act(() =>
      input.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true }),
      ),
    );
    expect(editor.get().quickAdd).not.toBeNull();
    expect(activeCircuit().parts).toHaveLength(1);
    key(input, "Enter");
    expect(activeCircuit().parts.at(-1)?.kind).toBe("nand");
  });

  it("announces the active result, inserts it on Enter, and restores trigger focus", () => {
    const { input, trigger } = openQuickAdd();
    expect(document.activeElement).toBe(input);
    const first = input.getAttribute("aria-activedescendant");
    key(input, "ArrowDown");
    const next = document.getElementById(input.getAttribute("aria-activedescendant")!)!;
    expect(next.id).not.toBe(first);
    expect(next.getAttribute("aria-selected")).toBe("true");
    expect(next.getAttribute("aria-label")).toBe("Light");
    key(input, "Enter");
    expect(activeCircuit().parts.at(-1)?.kind).toBe("led");
    expect(editor.get().quickAdd).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("never selects a nonexistent result when an empty search is navigated", () => {
    const { input } = openQuickAdd();
    type(input, "nothing-matches-this");
    key(input, "ArrowDown");
    key(input, "Enter");
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    expect(activeCircuit().parts).toHaveLength(1);
    expect(host.querySelector('[role="status"]')?.textContent).toContain("No parts match");
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Clear search"]')!.click());
    expect(input.value).toBe("");
    expect(document.activeElement).toBe(input);
    key(input, "Enter");
    expect(activeCircuit().parts.at(-1)?.kind).toBe("switch");
  });

  it("keeps clear and close controls usable after search focus moves within the popup", () => {
    vi.useFakeTimers();
    const { input, trigger } = openQuickAdd();
    type(input, "nand");
    const clear = host.querySelector<HTMLButtonElement>('[aria-label="Clear search"]')!;
    act(() => clear.focus());
    act(() => vi.advanceTimersByTime(200));
    expect(editor.get().quickAdd).not.toBeNull();
    key(clear, "Escape");
    expect(editor.get().quickAdd).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(activeCircuit().parts).toHaveLength(1);
  });

  it("exposes full option descriptions and distinguishes clearing a search from closing the popup", () => {
    const { input } = openQuickAdd();
    type(input, "nand");
    const option = host.querySelector<HTMLElement>('[role="option"]')!;
    const description = document.getElementById(option.getAttribute("aria-describedby")!);
    expect(description?.textContent).toContain("0 only when every input is 1.");
    const clear = host.querySelector<HTMLButtonElement>('[aria-label="Clear search"]')!;
    expect(clear.textContent).toBe("Clear");
    expect(host.querySelector<HTMLButtonElement>('[aria-label="Close"]')).not.toBeNull();
    type(input, "not-a-component");
    const browse = host.querySelector<HTMLButtonElement>(".cs-part-catalog-reset")!;
    expect(browse.textContent).toBe("Browse all parts");
    act(() => browse.click());
    expect(input.value).toBe("");
    expect(editor.get().quickAdd).not.toBeNull();
    expect(document.activeElement).toBe(input);
    expect(activeCircuit().parts).toHaveLength(1);
  });

  it("does not offer an incompatible chip when extending a wire", () => {
    const outputOnly = {
      id: "outputOnly",
      name: "Output only chip",
      isChip: true,
      wires: [],
      notes: [],
      parts: [{ id: "out", kind: "led", x: 0, y: 0, rot: 0 as const, props: {}, label: "OUT" }],
    };
    editor.set({ project: { ...project, circuits: { ...project.circuits, outputOnly } } });
    const { input } = openQuickAdd();
    act(() =>
      editor.set({
        quickAdd: { sx: 120, sy: 100, wx: 12, wy: 10, from: { part: "s", pin: "o", dir: "out" } },
      }),
    );
    type(input, "Output only chip");
    expect(host.querySelector('[role="option"]')).toBeNull();
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
  });

  it("keeps every matching result reachable beyond the initial suggestion count", () => {
    const { input } = openQuickAdd();
    type(input, "in");
    const options = host.querySelectorAll('[role="option"]');
    expect(options.length).toBeGreaterThan(12);
    for (let index = 0; index < options.length + 2; index++) key(input, "ArrowDown");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[options.length - 1]!.id);
    for (let index = 0; index < options.length + 2; index++) key(input, "ArrowUp");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0]!.id);
    expect(activeCircuit().parts).toHaveLength(1);
  });

  it("leaves Home and End available for native search caret movement and text selection", () => {
    const { input } = openQuickAdd();
    type(input, "nand");
    for (const key of ["Home", "End"]) {
      const event = new KeyboardEvent("keydown", { key, shiftKey: true, bubbles: true, cancelable: true });
      act(() => input.dispatchEvent(event));
      expect(event.defaultPrevented).toBe(false);
    }
  });
});
