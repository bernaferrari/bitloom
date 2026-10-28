// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Part, Project, Wire } from "../model/types";
import { activeCircuit, editor, engine, enterChip, loadProject, redo, setProp, undo } from "../state/editor";
import { Inspector } from "./Inspector";
import { parseNumericDraft } from "./inputValue";

let host: HTMLDivElement, root: Root;
function part(id: string, kind: string, props: Part["props"] = {}): Part { return { id, kind, label: id, props, x: 0, y: 0, rot: 0 }; }
function fixture(parts: Part[], wires: Wire[] = []): Project { return { id: "input-editing", name: "Inputs", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", notes: [], parts, wires } } }; }
function mount(project: Project, selected: string) {
  loadProject(project, { fit: false }); engine.reset();
  for (const component of project.circuits.main!.parts) if (["number", "switch"].includes(component.kind)) engine.setInput(component.id, 0);
  editor.set({ locale: "en", selection: [selected], sound: false, running: false });
  act(() => root.render(<Inspector />));
}
function field(name: string) { return [...host.querySelectorAll<HTMLInputElement>("input")].find((input) => input.getAttribute("aria-label") === name || host.querySelector(`label[for="${CSS.escape(input.id)}"]`)?.textContent === name)!; }
function type(input: HTMLInputElement, text: string) { act(() => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text); input.dispatchEvent(new Event("input", { bubbles: true })); }); }
function key(input: HTMLInputElement, key: string) { act(() => input.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key }))); }
function blur(input: HTMLInputElement) { act(() => input.dispatchEvent(new FocusEvent("focusout", { bubbles: true }))); }
function button(name: string) { return [...host.querySelectorAll<HTMLButtonElement>("button")].find((node) => node.getAttribute("aria-label") === name || node.textContent === name)!; }
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); localStorage.clear(); host = document.createElement("div"); document.body.append(host); root = createRoot(host);
});
afterEach(() => { act(() => root.unmount()); host.remove(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("complete numeric drafts", () => {
  it("accepts exact unsigned words and rejects partial, fractional and overflowing text", () => {
    for (const [text, value] of [["255", 255], ["0xFF", 255], ["0b1010_0011", 163], ["0xFFFF_FFFF", 4294967295]] as const)
      expect(parseNumericDraft(text, 0, 4294967295)).toEqual({ ok: true, value });
    for (const text of ["12oops", "1.5", "1e2", "0x", "0b102", "", "-1", "1__0"])
      expect(parseNumericDraft(text, 0, 255)).toEqual({ ok: false, reason: "syntax" });
    expect(parseNumericDraft("256", 0, 255)).toEqual({ ok: false, reason: "range" });
  });

  it("never prunes a wired splitter while a complete width is being typed", () => {
    const wires: Wire[] = Array.from({ length: 8 }, (_, index) => ({ id: `w${index}`, from: { part: "split", pin: `b${index}` }, to: { part: `y${index}`, pin: "i" } }));
    mount(fixture([part("split", "split", { bits: 8 }), ...Array.from({ length: 8 }, (_, index) => part(`y${index}`, "led"))], wires), "split");
    expect(button("Bits: 8").getAttribute("aria-pressed")).toBe("true");
    expect(host.textContent).toContain("Carries 8 bits, a number from 0 to 255.");
    act(() => button("Custom").click());
    const bits = field("Bits"), before = editor.get();
    type(bits, ""); type(bits, "1");
    expect(activeCircuit().wires).toBe(before.project.circuits.main!.wires);
    expect(editor.get().past).toBe(before.past);
    type(bits, "16"); key(bits, "Enter"); blur(bits);
    expect(activeCircuit().parts[0]!.props.bits).toBe(16);
    expect(activeCircuit().wires).toEqual(wires);
    expect(editor.get().past).toHaveLength(1);
    act(undo);
    expect(activeCircuit().parts[0]!.props.bits).toBe(8);
    expect(activeCircuit().wires).toEqual(wires);
    act(redo);
    expect(activeCircuit().parts[0]!.props.bits).toBe(16);
    expect(activeCircuit().wires).toEqual(wires);
  });

  it("keeps invalid property drafts visible, cancels without editing, and applies a deliberate step once", () => {
    mount(fixture([part("n", "number", { bits: 8 })]), "n");
    act(() => button("Custom").click());
    const bits = field("Bits"), before = editor.get();
    type(bits, "0"); blur(bits);
    expect(bits.value).toBe("0"); expect(bits.getAttribute("aria-invalid")).toBe("true");
    expect(host.querySelector('[role="alert"]')?.textContent).toContain("1 to 32");
    expect(editor.get().project).toBe(before.project);
    key(bits, "Escape"); expect(bits.value).toBe("8");
    expect(host.querySelector('[role="alert"]')).toBeNull();
    act(() => button("Bits +").click());
    expect(activeCircuit().parts[0]!.props.bits).toBe(9);
    expect(editor.get().past).toHaveLength(1);
  });

  it("sets common widths in one tap and keeps 1-bit gates free of width settings", () => {
    mount(fixture([part("n", "number", { bits: 4 }), part("g", "and")]), "n");
    act(() => button("Bits: 16").click());
    expect(activeCircuit().parts[0]!.props.bits).toBe(16);
    expect(host.textContent).toContain("Carries 16 bits, a number from 0 to 65,535.");
    act(() => editor.set({ selection: ["g"] }));
    const settings = host.querySelector(".cs-component-settings")!;
    expect(settings.querySelector(".cs-bit-width")).toBeNull();
    expect(host.querySelector(".cs-inspector-more .cs-bit-width")).not.toBeNull();
  });
});

describe("live source controls", () => {
  it("puts an explicit 0/1 action before inspection tools and updates the real signal", () => {
    mount(fixture([part("a", "switch"), part("y", "led")], [{ id: "w", from: { part: "a", pin: "o" }, to: { part: "y", pin: "i" } }]), "a");
    const before = editor.get(), input = host.querySelector(".cs-input-editor")!, signals = host.querySelector(".cs-inspector-signals")!;
    expect(input.compareDocumentPosition(signals) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const toggle = button("Set to 1 · Bit 0"); expect(toggle).toBeTruthy();
    act(() => toggle.click());
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(engine.value(engine.netAt("y", "i", "in"), 1)).toMatchObject({ v: 1, u: 0 });
    expect(editor.get().project).toBe(before.project); expect(editor.get().past).toBe(before.past);
  });

  it("applies complete decimal, hex and binary input without silently truncating mistakes", () => {
    mount(fixture([part("n", "number", { bits: 8 })]), "n");
    const input = field("Input value"), before = editor.get();
    type(input, "0xA5"); key(input, "Enter"); expect(engine.getInput("n")).toBe(165);
    type(input, "12garbage"); blur(input);
    expect(engine.getInput("n")).toBe(165); expect(input.getAttribute("aria-invalid")).toBe("true");
    type(input, "256"); key(input, "Enter");
    expect(engine.getInput("n")).toBe(165); expect(host.querySelector('[role="alert"]')?.textContent).toContain("0 to 255");
    key(input, "Escape"); expect(input.value).toBe("165");
    type(input, "0b1010_0011"); blur(input); expect(engine.getInput("n")).toBe(163);
    expect(editor.get().project).toBe(before.project); expect(editor.get().past).toBe(before.past);
  });

  it("keeps the top bit unsigned and preserves a dirty draft while the live input changes", () => {
    mount(fixture([part("n", "number", { bits: 32 })]), "n");
    const input = field("Input value");
    act(() => button("Bit 31").click()); expect(engine.getInput("n")).toBe(2147483648);
    type(input, "0xFFFF_FFFF");
    act(() => engine.setInput("n", 17)); expect(input.value).toBe("0xFFFF_FFFF");
    key(input, "Enter"); expect(engine.getInput("n")).toBe(4294967295);
    act(() => button("Bit 31").click()); expect(engine.getInput("n")).toBe(2147483647);
    act(() => setProp("n", "bits", 8));
    expect(input.value).toBe("255");
    expect(engine.value(engine.netAt("n", "o", "out"), 8)).toMatchObject({ v: 255, u: 0 });
    act(() => button("Bit 7").click()); expect(engine.getInput("n")).toBe(127);
  });
});

describe("input sources across chip occurrences", () => {
  function hierarchy(connected = true, kind = "number") {
    const project = fixture([part("a", "number", { bits: 4 }), part("b", "number", { bits: 4 }), part("left", "chip", { circuit: "child" }), part("right", "chip", { circuit: "child" })], connected ? [
      { id: "left-wire", from: { part: "a", pin: "o" }, to: { part: "left", pin: "boundary" } },
      { id: "right-wire", from: { part: "b", pin: "o" }, to: { part: "right", pin: "boundary" } },
    ] : []);
    project.circuits.child = { id: "child", name: "Child", isChip: true, notes: [], parts: [part("boundary", kind, { bits: 4 })], wires: [] };
    loadProject(project, { fit: false }); engine.setInput("a", 3); engine.setInput("b", 10); enterChip("right");
    editor.set({ locale: "en", selection: ["boundary"] }); act(() => root.render(<Inspector />));
  }
  it("finds the source of the actual containing occurrence without circuit or Undo changes", () => {
    hierarchy(); const before = editor.get();
    expect(host.querySelector(".cs-input-editor")).toBeNull();
    act(() => button("Find source in parent").click());
    expect(editor.get().active).toBe("main"); expect(editor.get().selection).toEqual(["b"]);
    expect(document.activeElement).toBe(host.querySelector(".cs-inspector-signals"));
    expect(engine.getInput("b")).toBe(10);
    expect(editor.get().project).toBe(before.project); expect(editor.get().past).toBe(before.past);
  });
  it("offers the containing chip when an unconnected parent input has no source to follow", () => {
    hierarchy(false, "button");
    expect(host.textContent).toContain("This input has no source in the parent circuit.");
    expect(host.querySelector(".cs-input-editor")).toBeNull();
    act(() => button("Inspect parent input").click());
    expect(editor.get().active).toBe("main"); expect(editor.get().selection).toEqual(["right"]);
  });
});


it("edits shared gate properties in one undo while leaving locked parts alone", () => {
  const project = fixture([part("a", "and", { bits: 1, inputs: 2 }), part("b", "or", { bits: 4, inputs: 3 }), { ...part("fixed", "and", { bits: 1 }), locked: true }]);
  mount(project, "a");
  act(() => editor.set({ selection: ["a", "b", "fixed"] }));
  const bits = [...host.querySelectorAll<HTMLInputElement>(".cs-shared-property input")].find(input => input.closest("label")?.textContent === "Bits")!;
  expect(bits.placeholder).toBe("Mixed values");
  type(bits, "8"); blur(bits);
  expect(activeCircuit().parts.map(part => part.props.bits)).toEqual([8, 8, 1]);
  act(() => undo());
  expect(activeCircuit().parts.map(part => part.props.bits)).toEqual([1, 4, 1]);
});

it("writes a ROM hex word through the document and restores it with Undo", () => {
  mount(fixture([part("rom", "rom", { bits: 8, addr: 2, data: "00 01 02 03" })]), "rom");
  const detail = [...host.querySelectorAll("details")].find(node => node.querySelector("summary")?.textContent === "ROM contents")!;
  act(() => { detail.open = true; detail.dispatchEvent(new Event("toggle")); });
  const input = host.querySelector<HTMLInputElement>('input[aria-label="Address 0"]')!;
  type(input, "A5"); blur(input);
  expect(activeCircuit().parts[0]!.props.data).toBe("a5 1 2 3");
  act(() => undo());
  expect(activeCircuit().parts[0]!.props.data).toBe("00 01 02 03");
});


it("edits individual input inversion and facing while preserving wires and Undo", () => {
  const project = fixture([part("a", "switch"), part("b", "switch"), part("gate", "and")], [
    { id: "a-in", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } },
    { id: "b-in", from: { part: "b", pin: "o" }, to: { part: "gate", pin: "i1" } },
  ]);
  mount(project, "gate");
  const checkbox = host.querySelector<HTMLInputElement>('input[aria-label="Negate input B"]')!;
  expect(checkbox.checked).toBe(false);
  act(() => checkbox.click());
  expect(activeCircuit().parts.find(part => part.id === "gate")!.props.negate).toBe(2);
  act(() => engine.setInput("a", 1));
  expect(engine.value(engine.netAt("gate", "o", "out"), 1)).toEqual({ v: 1, u: 0 });
  act(() => engine.setInput("b", 1));
  expect(engine.value(engine.netAt("gate", "o", "out"), 1)).toEqual({ v: 0, u: 0 });
  act(() => undo());
  expect(host.querySelector<HTMLInputElement>('input[aria-label="Negate input B"]')!.checked).toBe(false);
  const appearance = host.querySelector<HTMLDetailsElement>("[data-inspector-appearance]")!;
  expect(appearance.open).toBe(false);
  expect(appearance.querySelector("summary")?.textContent).toBe("Appearance");
  expect(appearance.contains(checkbox)).toBe(false);
  act(() => { appearance.open = true; appearance.dispatchEvent(new Event("toggle")); });
  const facing = host.querySelector<HTMLSelectElement>('select[aria-label="Facing"]')!;
  expect(appearance.contains(facing)).toBe(true);
  act(() => { facing.value = "2"; facing.dispatchEvent(new Event("change", { bubbles: true })); });
  expect(activeCircuit().parts.find(part => part.id === "gate")!.rot).toBe(2);
  expect(activeCircuit().wires).toEqual(project.circuits.main!.wires);
  act(() => undo());
  expect(activeCircuit().parts.find(part => part.id === "gate")!.rot).toBe(0);
});

it("commits a changed ROM word and moves focus to the next address with ArrowDown", () => {
  mount(fixture([part("rom", "rom", { bits: 8, addr: 2, data: "00 01 02 03" })]), "rom");
  const detail = [...host.querySelectorAll("details")].find(node => node.querySelector("summary")?.textContent === "ROM contents")!;
  act(() => { detail.open = true; detail.dispatchEvent(new Event("toggle")); });
  const input = host.querySelector<HTMLInputElement>('input[aria-label="Address 0"]')!;
  input.focus(); type(input, "A5"); key(input, "ArrowDown");
  expect(activeCircuit().parts[0]!.props.data).toBe("a5 1 2 3");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Address 1");
});


describe("predictable setting controls", () => {
  it("steps the typed draft once and keeps invalid drafts for correction", () => {
    mount(fixture([part("n", "number", { bits: 8 })]), "n");
    act(() => button("Custom").click());
    const input = field("Bits");
    type(input, "12");
    act(() => button("Bits +").click());
    expect(activeCircuit().parts[0]!.props.bits).toBe(13);
    expect(editor.get().past).toHaveLength(1);
    type(input, "oops");
    act(() => button("Bits +").click());
    expect(input.value).toBe("oops");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(activeCircuit().parts[0]!.props.bits).toBe(13);
  });
  it("reveals a custom width restored by Undo after choosing a preset", () => {
    mount(fixture([part("n", "number", { bits: 3 })]), "n");
    act(() => button("Bits: 8").click());
    expect(field("Bits")).toBeUndefined();
    act(() => undo());
    expect(field("Bits").value).toBe("3");
    expect(button("Custom").getAttribute("aria-pressed")).toBe("true");
  });
});

it("keeps cosmetic controls in Appearance without hiding functional screen colour mode", () => {
  mount(fixture([part("lamp", "led")]), "lamp");
  const appearance = host.querySelector<HTMLDetailsElement>("[data-inspector-appearance]")!;
  expect(appearance.open).toBe(false);
  expect(appearance.querySelectorAll(".swatch").length).toBeGreaterThan(1);
  expect(appearance.contains(host.querySelector(".cs-inspector-signals"))).toBe(false);
  act(() => { appearance.open = true; });
  const swatch = appearance.querySelector<HTMLButtonElement>(".swatch")!;
  const colour = swatch.getAttribute("aria-label")!.replace("Colour ", "");
  act(() => swatch.click());
  expect(activeCircuit().parts[0]!.props.color).toBe(colour);
  act(undo);
  expect(activeCircuit().parts[0]!.props.color).toBeUndefined();

  mount(fixture([part("display", "screen")]), "display");
  const screenAppearance = host.querySelector("[data-inspector-appearance]")!;
  const rgb = [...host.querySelectorAll("button")].find(button => button.textContent === "RGB")!;
  expect(rgb).toBeDefined();
  expect(screenAppearance.contains(rgb)).toBe(false);
});
