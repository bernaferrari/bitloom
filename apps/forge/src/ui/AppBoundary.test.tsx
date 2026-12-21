// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { AppBoundary, isViewLoadError } from "./AppBoundary";
import { editor } from "../state/editor";
vi.mock("../state/storage", () => ({ downloadJson: vi.fn(), flushPendingSave: vi.fn(() => true) }));
import { downloadJson, flushPendingSave } from "../state/storage";
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => vi.restoreAllMocks());
it.each(["Unable to preload CSS for /assets/editor.css", "Failed to fetch dynamically imported module", "Importing a module script failed"])("identifies a view load failure: %s", message => {
  expect(isViewLoadError(new Error(message))).toBe(true);
  expect(isViewLoadError(new Error("Invalid circuit"))).toBe(false);
});
it("offers honest recovery, hides diagnostics and preserves a download when storage fails", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  editor.set({ locale: "en", project: { ...editor.get().project, circuits: { main: { id: "main", name: "Main", notes: [], wires: [], parts: [{ id: "a", kind: "switch", rot: 0, x: 0, y: 0, props: {} }] } }, main: "main" } });
  const host = document.createElement("div"), root = createRoot(host);
  const Broken = (): never => { throw new Error("Unable to preload CSS for /assets/editor.css"); };
  act(() => root.render(<AppBoundary><Broken /></AppBoundary>));
  expect(host.querySelector("h1")?.textContent).toBe("This view couldn’t load");
  expect(host.querySelector("details")?.open).toBe(false);
  expect(host.textContent).not.toContain("Your work is saved");
  vi.mocked(flushPendingSave).mockReturnValue(false);
  act(() => host.querySelector<HTMLButtonElement>(".primary")!.click());
  expect(host.querySelector('[role="alert"]')?.textContent).toContain("Download a copy");
  act(() => [...host.querySelectorAll<HTMLButtonElement>("button")].find(b => b.textContent === "Download circuit")!.click());
  expect(downloadJson).toHaveBeenCalledWith(editor.get().project);
  act(() => root.unmount());
});
