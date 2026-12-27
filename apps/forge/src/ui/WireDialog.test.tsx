// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { activeCircuit, editor, engine, emptyProject, loadProject, undo } from "../state/editor";
import { listenEditorKeys } from "./editorShortcuts";
import { WireDialog } from "./WireDialog";

let root: ReturnType<typeof createRoot>;
let stop: () => void;
const picks = () => Array.from(document.querySelectorAll("select"));
const key = (key: string, shiftKey = false) =>
  act(() => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, shiftKey, bubbles: true, cancelable: true }),
    );
  });
const choose = (index: number, value: string) =>
  act(() => {
    const target = picks()[index]!;
    target.value = value;
    target.dispatchEvent(new Event("change", { bubbles: true }));
  });
const button = () => document.querySelector<HTMLButtonElement>("button.primary")!;

beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.open = false;
    },
  });
});
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const p = emptyProject();
  p.circuits[p.main]!.parts = [
    { id: "a", kind: "switch", x: 1, y: 1, rot: 0, props: {} },
    { id: "b", kind: "switch", x: 1, y: 4, rot: 0, props: {} },
    { id: "x", kind: "led", x: 9, y: 1, rot: 0, props: {} },
    { id: "y", kind: "led", x: 9, y: 4, rot: 0, props: {} },
    { id: "bus", kind: "probe", x: 9, y: 8, rot: 0, props: { bits: 8 } },
  ];
  loadProject(p, { fit: false });
  editor.set({ locale: "en", selection: ["b"], running: false, sound: false });
  engine.setInput("b", 1);
  stop = listenEditorKeys(() => ({ x: 0, y: 0 }));
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<WireDialog />));
});
afterEach(() => {
  stop();
  act(() => root.unmount());
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

it("creates and reconnects with Shift+W without picking a canvas target", () => {
  key("W", true);
  expect(picks()).toHaveLength(2);
  expect(document.activeElement).toBe(picks()[0]);
  expect(picks()[0]!.value).toBe(JSON.stringify(["b", "o"]));
  expect(new Set([...picks()[0]!.options].map((o) => o.text)).size).toBe(2);
  choose(1, JSON.stringify(["bus", "i"]));
  expect(button().disabled).toBe(true);
  expect(document.querySelector("[role=status]")!.textContent).toContain("8 bits");
  key("Escape");
  expect(editor.get().past).toHaveLength(0);
  expect(document.querySelector("dialog")).toBeNull();
  key("W", true);
  act(() => button().click());
  const original = activeCircuit().wires[0]!;
  expect(original.from).toEqual({ part: "b", pin: "o" });
  expect(engine.value(engine.netAt("x", "i", "in"), 1)).toEqual({ v: 1, u: 0 });
  expect(document.querySelector("dialog")).toBeNull();
  key("W", true);
  choose(0, original.id);
  choose(2, JSON.stringify(["y", "i"]));
  expect(button().textContent).toBe("Reconnect");
  act(() => button().click());
  expect(activeCircuit().wires).toEqual([{ ...original, to: { part: "y", pin: "i" } }]);
  expect(editor.get().past).toHaveLength(2);
  act(undo);
  expect(activeCircuit().wires).toEqual([original]);
});
