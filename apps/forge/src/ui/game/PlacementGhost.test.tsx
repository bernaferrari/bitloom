// @vitest-environment jsdom
import { act, createRef } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { editor, emptyProject, loadProject } from "../../state/editor";
import { PlacementGhost } from "./PlacementGhost";

it("clears a placement preview when the pointer leaves the canvas or the window loses focus", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  loadProject(emptyProject(), { fit: false });
  editor.set({ placing: { kind: "and", rot: 0 }, camera: { x: 0, y: 0, zoom: 1 } });
  const host = document.createElement("div"), stage = createRef<HTMLDivElement>(), root = createRoot(host);
  document.body.append(host);
  act(() => root.render(<div ref={stage}><svg className="canvas" /><PlacementGhost stage={stage} /></div>));
  const move = () => act(() => host.querySelector("svg.canvas")!.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 120, clientY: 140 })));
  move(); expect(host.querySelector(".gm-ghost")).not.toBeNull();
  act(() => window.dispatchEvent(new MouseEvent("pointerout", { relatedTarget: null })));
  expect(host.querySelector(".gm-ghost")).toBeNull();
  move(); expect(host.querySelector(".gm-ghost")).not.toBeNull();
  act(() => window.dispatchEvent(new Event("blur")));
  expect(host.querySelector(".gm-ghost")).toBeNull();
  act(() => root.unmount()); host.remove(); editor.set({ placing: null }); vi.unstubAllGlobals();
});
