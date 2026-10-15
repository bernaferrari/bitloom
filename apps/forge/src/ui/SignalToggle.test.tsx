// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { editor, emptyProject, loadProject } from "../state/editor";
import { signalView } from "../state/signalView";
import { SignalToggle } from "./SignalToggle";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  const project = emptyProject("Learning circuit");
  project.circuits[project.main]!.parts = [
    { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: { value: 1 } },
  ];
  loadProject(project, { fit: false });
  editor.set({ locale: "en", sound: false });
  signalView.set({ enabled: true });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<SignalToggle />));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("discoverable signal control", () => {
  it("shows a readable label and toggles the presentation without changing the circuit or edit history", () => {
    const before = editor.get();
    const button = container.querySelector("button")!;
    expect(button.textContent).toBe("01Signals");
    expect(button.getAttribute("aria-label")).toBe("Hide signal values");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    act(() => button.click());
    expect(button.getAttribute("aria-label")).toBe("Follow signals");
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(localStorage.getItem("forge:signal-view")).toBe("off");
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().future).toBe(before.future);
  });

  it("localizes the visible label and action together when the locale changes", () => {
    act(() => editor.set({ locale: "pt" }));
    const button = container.querySelector("button")!;
    expect(button.textContent).toBe("01Sinais");
    expect(button.getAttribute("aria-label")).toBe("Ocultar valores dos sinais");
    act(() => editor.set({ locale: "zh-TW" }));
    expect(button.textContent).toBe("01訊號");
    expect(button.getAttribute("aria-label")).toBe("隱藏訊號數值");
  });
});
