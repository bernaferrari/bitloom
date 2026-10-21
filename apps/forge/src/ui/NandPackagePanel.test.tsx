// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { editor, loadProject, undo } from "../state/editor";
import type { Project } from "../model/types";
import { NandPackagePanel } from "./NandPackagePanel";

let root: ReturnType<typeof createRoot>;
const host = document.createElement("div");
afterEach(() => { act(() => root.unmount()); host.remove(); vi.unstubAllGlobals(); });
it("creates an explicit undoable physical copy and blocks stale exports without changing the logical circuit", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); document.body.append(host); root = createRoot(host);
  const project: Project = { id: "nand-ui", name: "NAND", main: "main", updatedAt: 0, circuits: {
    main: { id: "main", name: "Main", notes: [], wires: [], parts: [{ id: "nand", kind: "nand", x: 0, y: 0, rot: 0, props: {} }] },
  } };
  loadProject(project, { fit: false }); editor.set({ locale: "en" });
  act(() => root.render(<NandPackagePanel partId="nand" />));
  act(() => [...host.querySelectorAll("button")].find((button) => button.textContent === "Preview package mapping")!.click());
  expect(editor.get().project.circuits).toBe(project.circuits);
  expect(editor.get().project.nandRealization).toBeDefined();
  const download = () => [...host.querySelectorAll("button")].find((button) => button.textContent === "Download KiCad ZIP")!;
  expect(download().disabled).toBe(false);
  const mapped = editor.get().project;
  act(() => editor.set({ project: { ...mapped, circuits: { main: { ...mapped.circuits.main!, parts: [...mapped.circuits.main!.parts, { id: "new", kind: "switch", x: 20, y: 0, rot: 0, props: {} }] } } } }));
  expect(download().disabled).toBe(true);
  expect(host.textContent).toContain("The logical circuit changed.");
  act(() => undo());
  expect(editor.get().project.nandRealization).toBeUndefined();
  expect(editor.get().project.circuits).toBe(project.circuits);
});
