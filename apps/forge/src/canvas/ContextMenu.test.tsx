// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../model/types";
import { activeCircuit, editor, loadProject } from "../state/editor";
import { ContextMenu, boardMenuKind, nextMenuIndex } from "./Canvas2D";
import { wireTagEdit } from "../state/wireTagEdit";
import { LOCALES, translate } from "../i18n";
import "../i18n-fr";
import "../i18n-hi";
import "../i18n-zh-TW";
import "../i18n-zh-CN";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const project: Project = {
  id: "p",
  name: "p",
  main: "m",
  updatedAt: 0,
  circuits: {
    m: {
      id: "m",
      name: "Main",
      notes: [],
      parts: [
        { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
        { id: "g", kind: "not", x: 10, y: 0, rot: 0, props: {} },
      ],
      wires: [{ id: "w", from: { part: "a", pin: "o" }, to: { part: "g", pin: "i0" } }],
    },
  },
};

let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  loadProject(structuredClone(project), { fit: false });
  editor.set({ locale: "en" });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const open = (selection: string[], extra: { part?: string; wire?: string } = {}) => {
  editor.set({ selection });
  const onClose = vi.fn();
  act(() => root.render(null));
  act(() => root.render(<ContextMenu menu={{ sx: 40, sy: 40, wx: 4, wy: 4, ...extra }} onClose={onClose} />));
  return onClose;
};
const items = () => [...host.querySelectorAll<HTMLElement>("[role^='menuitem']")];
const key = (k: string) => act(() => void document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })));

describe("board menu", () => {
  it("shows the part menu for a selected part, with Copy and Cut, and focuses the first item", () => {
    open(["g"], { part: "g" });
    const menu = host.querySelector("[role='menu']")!;
    expect(menu.getAttribute("data-kind")).toBe("parts");
    expect(items().map((x) => x.dataset.menuItem)).toEqual(["rotate", "copy", "cut", "duplicate", "chip", "delete"]);
    expect(document.activeElement).toBe(items()[0]);
  });

  it("walks items with the arrow keys and closes on Escape", () => {
    const onClose = open(["g"], { part: "g" });
    key("ArrowDown");
    expect((document.activeElement as HTMLElement).dataset.menuItem).toBe("copy");
    key("ArrowUp");
    key("ArrowUp");
    expect((document.activeElement as HTMLElement).dataset.menuItem).toBe("delete");
    key("End");
    key("Home");
    expect((document.activeElement as HTMLElement).dataset.menuItem).toBe("rotate");
    key("Escape");
    expect(onClose).toHaveBeenCalled();
  });

  it("shows colours and Name for a wire, and a colour applies as one undo step", () => {
    open(["w"], { wire: "w" });
    expect(host.querySelector("[role='menu']")!.getAttribute("data-kind")).toBe("wires");
    const violet = host.querySelector<HTMLElement>("[data-tag='violet']")!;
    act(() => violet.click());
    expect(activeCircuit().wires[0]!.tag).toBe("violet");
    expect(editor.get().past).toHaveLength(1);
    open(["w"], { wire: "w" });
    // The current colour is where the keyboard lands.
    expect((document.activeElement as HTMLElement).dataset.tag).toBe("violet");
    act(() => host.querySelector<HTMLElement>("[data-menu-item='name']")!.click());
    expect(wireTagEdit.get().id).toBe("w");
  });

  it("shows the board menu with Paste on empty space, in the user's language", () => {
    open([]);
    expect(items().map((x) => x.dataset.menuItem)).toEqual(["add", "note", "paste", "selectAll", "fit"]);
    editor.set({ locale: "pt" });
    open([]);
    expect(host.textContent).toContain("Colar");
    expect(host.textContent).toContain("Selecionar tudo");
    expect(host.textContent).toContain("Ajustar à tela");
  });

  it("has every menu string in every language", () => {
    for (const { id } of LOCALES) for (const k of ["menu.copy", "menu.cut", "menu.paste", "menu.duplicate", "menu.selectAll", "menu.zoomFit"]) expect(translate(id, k)).not.toBe(k);
  });

  it("picks the right menu and wraps arrow navigation", () => {
    const c = project.circuits.m!;
    expect(boardMenuKind(["w", "g"], c)).toBe("parts");
    expect(boardMenuKind(["w"], c)).toBe("wires");
    expect(boardMenuKind([], c)).toBe("board");
    expect(nextMenuIndex("ArrowDown", 2, 3)).toBe(0);
    expect(nextMenuIndex("ArrowUp", 0, 3)).toBe(2);
    expect(nextMenuIndex("x", 0, 3)).toBeNull();
  });
});
