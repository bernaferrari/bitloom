import { isProbed, wireProbeStore } from "../canvas/wireProbes";
// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { activeCircuit, clockCycles, editor, emptyProject, engine, loadProject } from "../state/editor";
import { editorChromeCopy } from "./editorChromeCopy";
import { registerSlots } from "./game/placing";
import { keyState } from "./keys";
import { listenEditorKeys } from "./editorShortcuts";

let dispose: () => void;
const press = (target: Element, key: string, options: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options });
  target.dispatchEvent(event);
  return event;
};

beforeEach(() => {
  const project = emptyProject();
  project.circuits[project.main]!.parts = [
    { id: "gate", kind: "and", x: 10, y: 12, rot: 0, props: {} },
  ];
  loadProject(project, { fit: false });
  editor.set({ selection: ["gate"], palette: false, shortcuts: false });
  document.body.replaceChildren();
  registerSlots([{ kind: "and" }, { kind: "or" }]);
  dispose = listenEditorKeys(() => ({ x: 400, y: 300 }));
});

afterEach(() => {
  dispose();
  registerSlots([]);
});

describe("editor shortcuts respect native controls", () => {
  it.each(["checkbox", "radio"])("keeps Undo and Escape available from a %s without stealing its native navigation", type => {
    const control = document.createElement("input"); control.type = type;
    document.body.append(control); control.focus();
    editor.set({ placing: { kind: "and", rot: 0, repeat: true } });
    for (const key of [" ", "ArrowLeft", "ArrowDown", "Enter"]) expect(press(control, key).defaultPrevented).toBe(false);
    expect(press(control, "z", { ctrlKey: true }).defaultPrevented).toBe(true);
    press(control, "Escape"); expect(editor.get().placing).toBeNull();
  });

  it("leaves button activation, selection navigation and list deletion to the focused control", () => {
    const button = document.createElement("button");
    const icon = document.createElement("span");
    button.append(icon);
    const option = document.createElement("div");
    option.setAttribute("role", "option");
    document.body.append(button, option);
    button.focus();
    for (const key of [" ", "Enter", "ArrowLeft"]) {
      expect(press(icon, key).defaultPrevented).toBe(false);
    }
    for (const key of ["Backspace", "Delete"]) press(option, key);
    expect(keyState.space).toBe(false);
    expect(activeCircuit().parts[0]).toMatchObject({ x: 10, y: 12, rot: 0 });
    expect(activeCircuit().parts).toHaveLength(1);
    expect(editor.get().view).toBe("2d");
  });

  it("still deletes the selection after a click on an inspector button such as Rotate", () => {
    const button = document.createElement("button");
    document.body.append(button);
    button.focus();
    editor.set({ selection: [activeCircuit().parts[0]!.id] });
    press(button, "Delete");
    expect(activeCircuit().parts).toHaveLength(0);
  });

  it("does not steal editable text or modal shortcuts", () => {
    const input = document.createElement("input");
    const modal = document.createElement("div");
    modal.setAttribute("role", "dialog");
    const button = document.createElement("button");
    modal.append(button);
    document.body.append(input, modal);
    press(input, "a", { ctrlKey: true });
    press(button, "d", { metaKey: true });
    expect(activeCircuit().parts).toHaveLength(1);
    expect(editor.get().selection).toEqual(["gate"]);
    expect(press(input, "k", { metaKey: true }).defaultPrevented).toBe(false);
    expect(editor.get().palette).toBe(false);
  });

  it("keeps canvas commands and modifier shortcuts available", () => {
    expect(press(document.body, "ArrowRight").defaultPrevented).toBe(true);
    expect(activeCircuit().parts[0]!.x).toBe(11);
    const button = document.createElement("button");
    document.body.append(button);
    expect(press(button, "d", { metaKey: true }).defaultPrevented).toBe(true);
    expect(activeCircuit().parts).toHaveLength(2);
  });

  it("zooms around the last pointer with plain +, = and - but leaves text editing alone", () => {
    editor.set({ camera: { zoom: 1, x: 5, y: 10 }, view: "2d" });
    expect(press(document.body, "+", { shiftKey: true }).defaultPrevented).toBe(true);
    expect(editor.get().camera).toEqual({ zoom: 1.25, x: 85, y: 70 });
    press(document.body, "-");
    expect(editor.get().camera).toEqual({ zoom: 1, x: 5, y: 10 });
    press(document.body, "=");
    expect(editor.get().camera.zoom).toBe(1.25);
    const input = document.createElement("input");
    document.body.append(input);
    expect(press(input, "-").defaultPrevented).toBe(false);
    expect(editor.get().camera.zoom).toBe(1.25);
  });

  it("rotates a held part after picking it from a focused hotbar button", () => {
    const button = document.createElement("button");
    document.body.append(button);
    button.focus();
    editor.set({ placing: { kind: "and", rot: 0 } });
    press(button, "r");
    expect(editor.get().placing!.rot).toBe(1);
  });

  it("drops a held pan modifier when the window loses focus", () => {
    expect(press(document.body, " ").defaultPrevented).toBe(true);
    expect(keyState.space).toBe(true);
    window.dispatchEvent(new Event("blur"));
    expect(keyState.space).toBe(false);
  });
});

describe("the visible hotbar owns its printed shortcuts", () => {
  it.each(["workshop", "level"])(
    "picks and rotates parts in a %s without switching views",
    (mode) => {
      editor.set((s) => ({
        project: {
          ...s.project,
          ...(mode === "level" ? { levelId: "test-level" } : { workshop: true }),
        },
      }));
      press(document.body, "2", { code: "Digit2" });
      expect(editor.get().placing).toMatchObject({ kind: "or", rot: 0 });
      expect(editor.get().view).toBe("2d");
      press(document.body, "r");
      expect(editor.get().placing!.rot).toBe(1);
      press(document.body, "R", { shiftKey: true });
      expect(editor.get().placing!.rot).toBe(0);
      press(document.body, "2", { code: "Digit2", repeat: true });
      expect(editor.get().placing!.kind).toBe("or");
      press(document.body, "Escape");
      expect(editor.get().placing).toBeNull();
    },
  );

  it("picks parts-bar tiles with 1–9, keeps views on ⌥1–4, and rotates held parts in free build", () => {
    press(document.body, "2", { code: "Digit2" });
    expect(editor.get().view).toBe("2d");
    expect(editor.get().placing).toMatchObject({ kind: "led" });
    press(document.body, "2", { code: "Digit2" });
    expect(editor.get().placing).toBeNull();
    press(document.body, "2", { code: "Digit2", altKey: true });
    expect(editor.get().view).toBe("iso");
    press(document.body, "1", { code: "Digit1", altKey: true });
    expect(editor.get().view).toBe("2d");
    editor.set({ placing: { kind: "and", rot: 0 } });
    press(document.body, "r");
    expect(editor.get().placing!.rot).toBe(1);
    expect(activeCircuit().parts[0]!.rot).toBe(0);
  });

  it("steps one whole clock cycle on '.' and confirms saving in the current locale", async () => {
    engine.reset();
    const project = editor.get().project;
    expect(clockCycles()).toBe(0);
    press(document.body, ".");
    expect(clockCycles()).toBe(1);
    press(document.body, ".");
    expect(clockCycles()).toBe(2);
    expect(engine.ticks % 2).toBe(1);
    for (const locale of ["en", "pt"] as const) {
      editor.set({ locale, toasts: [] });
      expect(press(document.body, "s", { metaKey: true }).defaultPrevented).toBe(true);
      await Promise.resolve();
      expect(editor.get().toasts.at(-1)?.text).toBe(editorChromeCopy(locale, "savedLocal"));
      expect(JSON.parse(localStorage.getItem(`forge:project:${project.id}`)!).id).toBe(project.id);
    }
    expect(editor.get().project).toBe(project);
    expect(editor.get().past).toHaveLength(0);
  });
});

it("P pins a selected wire without editing circuit history and leaves typing alone", () => {
  const project = emptyProject();
  project.circuits[project.main]!.parts = [{ id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} }, { id: "y", kind: "led", x: 10, y: 0, rot: 0, props: {} }];
  project.circuits[project.main]!.wires = [{ id: "wire", from: { part: "a", pin: "o" }, to: { part: "y", pin: "i" } }];
  loadProject(project, { fit: false }); editor.set({ selection: ["wire"] }); wireProbeStore.set({ byProject: {} });
  const before = editor.get();
  press(document.body, "p"); expect(isProbed("wire")).toBe(true);
  expect(editor.get().project).toBe(before.project); expect(editor.get().past).toBe(before.past);
  const input = document.createElement("input"); document.body.append(input);
  press(input, "p"); expect(isProbed("wire")).toBe(true);
  press(document.body, "p"); expect(isProbed("wire")).toBe(false);
});
