// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { editor } from "../state/editor";
import { CameraDock3D } from "./CameraDock3D";
import { EMPTY_CAMERA_AVAILABILITY, type CameraAvailability } from "./cameraActions";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root, container: HTMLDivElement;
const onAction = vi.fn();
const ready: CameraAvailability = { ready: true, content: true, selection: true, zoomIn: true, zoomOut: true };
const render = (availability: CameraAvailability) => act(() => root.render(<CameraDock3D availability={availability} onAction={onAction} />));
const button = (name: string) => container.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;

beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
  onAction.mockClear();
  editor.set({ locale: "en" });
  container = document.createElement("div"); document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => { act(() => root.unmount()); container.remove(); vi.unstubAllGlobals(); });

describe("discoverable camera dock", () => {
  it("keeps a visible Fit action, names every icon, and routes actions without changing the document or edit history", () => {
    const before = editor.get();
    render(ready);
    expect(button("Fit circuit").textContent).toContain("Fit");
    const names = ["Fit selection", "Zoom out", "Zoom in", "Reset view angle"];
    expect(button("Fit selection")).toBeNull();
    act(() => button("Fit circuit").click());
    for (const name of names) {
      act(() => button("Camera").click());
      act(() => button(name).click());
    }
    expect(onAction.mock.calls.map(([action]) => action)).toEqual(["fit", "selection", "out", "in", "reset"]);
    expect(editor.get().project).toBe(before.project);
    expect(editor.get().past).toBe(before.past);
    expect(editor.get().camera).toBe(before.camera);
  });

  it("turns the view in steps without closing the menu, and offers no turn on the board camera", () => {
    render(ready);
    act(() => button("Camera").click());
    act(() => button("Turn left").click());
    act(() => button("Turn right").click());
    act(() => button("Turn right").click());
    expect(onAction.mock.calls.map(([action]) => action)).toEqual(["left", "right", "right"]);
    act(() => root.render(<CameraDock3D mode="pcb" availability={ready} onAction={onAction} />));
    expect(button("Turn left")).toBeNull();
  });

  it("disables unavailable actions and explains selection instead of offering a dead command", () => {
    render(EMPTY_CAMERA_AVAILABILITY);
    expect(button("Fit circuit").disabled).toBe(true);
    act(() => button("Camera").click());
    expect(["Fit selection", "Zoom out", "Zoom in", "Turn left", "Turn right", "Reset view angle"].every((name) => button(name).disabled)).toBe(true);
    render({ ...ready, selection: false, zoomIn: false });
    expect(button("Fit selection").disabled).toBe(true);
    expect(button("Fit selection").title).toBe("Select a part or wire to focus");
    expect(button("Zoom in").disabled).toBe(true);
    expect(button("Zoom out").disabled).toBe(false);
    act(() => button("Fit selection").click());
    expect(onAction).not.toHaveBeenCalled();
  });

  it("localizes the visible label and accessible actions together", () => {
    render(ready);
    act(() => editor.set({ locale: "pt" }));
    expect(button("Enquadrar circuito").textContent).toContain("Enquadrar");
    expect(container.querySelector("[role='group']")?.getAttribute("aria-label")).toBe("Câmera");
  });

  it("describes the different board camera gestures only inside the camera disclosure", () => {
    act(() => root.render(<CameraDock3D mode="pcb" availability={ready} onAction={onAction} />));
    expect(container.querySelector(".cs-camera-gestures")).toBeNull();
    act(() => button("Camera").click());
    expect(container.querySelector(".cs-camera-gestures")?.textContent).toBe("Drag to orbit, right-drag to pan, scroll to zoom.");
    act(() => container.querySelector("[role='dialog']")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })));
    expect(container.querySelector(".cs-camera-gestures")).toBeNull();
    expect(document.activeElement).toBe(button("Camera"));
  });
});
