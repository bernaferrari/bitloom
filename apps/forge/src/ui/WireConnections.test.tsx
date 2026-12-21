// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { WireConnections } from "./WireConnections";
import { activeCircuit, editor, loadProject, undo } from "../state/editor";
import type { Project } from "../model/types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
it("stages both ends, cancels safely, warns about an occupied input, and reconnects in one Undo", () => {
  const before = editor.get();
  const project: Project = { id: "wire-form", name: "Wire", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "a", kind: "switch", label: "A", x: 0, y: 0, rot: 0, props: {} },
    { id: "b", kind: "switch", label: "B", x: 0, y: 8, rot: 0, props: {} },
    { id: "x", kind: "led", label: "X", x: 20, y: 0, rot: 0, props: {} },
    { id: "y", kind: "led", label: "Y", x: 20, y: 8, rot: 0, props: {} },
  ], wires: [
    { id: "w", from: { part: "a", pin: "o" }, to: { part: "x", pin: "i" }, label: "Keep me" },
    { id: "occupied", from: { part: "a", pin: "o" }, to: { part: "y", pin: "i" } },
  ] } } };
  loadProject(project, { fit: false });
  const host = document.createElement("div"), root = createRoot(host);
  try {
    act(() => root.render(<WireConnections project={project} circuit={project.circuits.main!} wire={project.circuits.main!.wires[0]!} locale="en" />));
    const choose = (index: number, part: string, pin: string) => act(() => {
      const select = host.querySelectorAll("select")[index]!;
      select.value = JSON.stringify([part, pin]); select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const click = (text: string) => act(() => { [...host.querySelectorAll("button")].find(b => b.textContent === text)!.click(); });
    choose(0, "b", "o"); choose(1, "y", "i");
    expect(activeCircuit().wires).toEqual(project.circuits.main!.wires);
    expect(host.querySelector('[role="status"]')?.textContent).toContain("Replaces");
    click("Cancel");
    expect(host.querySelectorAll("button")).toHaveLength(0);
    choose(0, "b", "o"); choose(1, "y", "i"); click("Replace connection");
    expect(activeCircuit().wires).toEqual([{ id: "w", from: { part: "b", pin: "o" }, to: { part: "y", pin: "i" }, label: "Keep me" }]);
    undo(); expect(activeCircuit().wires).toEqual(project.circuits.main!.wires);
  } finally { act(() => root.unmount()); editor.set(before); }
});
