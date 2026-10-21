// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { canvasControlBox, canvasControls, canvasOcclusions, observeCanvasControls } from "./canvasOcclusion";

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

it("refreshes paused canvas blockers when a mounted contextual panel opens or closes on desktop", async () => {
  document.body.innerHTML = '<div class="editor"><main><svg /></main><div class="cs-pro-workspace-panels" data-open="false" hidden><input /></div></div>';
  const svg = document.querySelector("svg")!;
  const panel = document.querySelector<HTMLElement>(".cs-pro-workspace-panels")!;
  const observed: Element[] = [];
  vi.stubGlobal("ResizeObserver", class {
    observe(element: Element) { observed.push(element); }
    disconnect() { observed.length = 0; }
  });
  const changed = vi.fn();
  const stop = observeCanvasControls(svg, changed);
  expect(observed).not.toContain(panel);
  panel.dataset.open = "true";
  panel.hidden = false;
  await Promise.resolve();
  expect(changed).toHaveBeenCalledOnce();
  expect(canvasControls(svg)).toContain(panel);
  expect(observed).toContain(panel);
  panel.dataset.panelPlacement = "top-left:12,12,320,400";
  await Promise.resolve();
  expect(changed).toHaveBeenCalledTimes(2);
  panel.dataset.open = "false";
  panel.hidden = true;
  await Promise.resolve();
  expect(changed).toHaveBeenCalledTimes(3);
  expect(observed).not.toContain(panel);
  stop();
  panel.dataset.open = "true";
  await Promise.resolve();
  expect(changed).toHaveBeenCalledTimes(3);
});

it("measures and observes the actual construction dock and camera popup relative to a 3D div host", async () => {
  document.body.innerHTML = '<div class="editor"><main><div class="scene3d"><div class="scene3d-gl" /></div></main></div>';
  const host = document.querySelector<HTMLElement>(".scene3d-gl")!;
  vi.spyOn(host, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 50, 800, 650));
  const observed = new Set<Element>();
  let resize = () => {};
  vi.stubGlobal("ResizeObserver", class {
    constructor(changed: () => void) { resize = changed; }
    observe(element: Element) { observed.add(element); }
    disconnect() { observed.clear(); }
  });
  const changed = vi.fn(), stop = observeCanvasControls(host, changed);
  expect(observed).toEqual(new Set([host]));

  const dock = document.createElement("div");
  dock.className = "cs-3d-construction-dock";
  const dockBounds = vi.spyOn(dock, "getBoundingClientRect").mockReturnValue(new DOMRect(350, 620, 320, 52));
  host.parentElement!.append(dock);
  await Promise.resolve();
  expect(changed).toHaveBeenCalledOnce();
  expect(observed).toContain(dock);
  expect(canvasControls(host)).toContain(dock);
  expect(canvasControlBox(host, ".cs-3d-construction-dock")).toEqual({ x: 250, y: 570, w: 320, h: 52 });
  expect(canvasOcclusions(host)).toContainEqual({ x: 244, y: 564, w: 332, h: 64 });

  dockBounds.mockReturnValue(new DOMRect(290, 620, 440, 52));
  resize();
  expect(changed).toHaveBeenCalledTimes(2);
  expect(canvasControlBox(host, ".cs-3d-construction-dock")).toEqual({ x: 190, y: 570, w: 440, h: 52 });

  const camera = document.createElement("div");
  camera.className = "cs-camera-dock";
  const popup = document.createElement("section");
  popup.className = "cs-chrome-panel";
  vi.spyOn(popup, "getBoundingClientRect").mockReturnValue(new DOMRect(430, 300, 280, 300));
  camera.append(popup);
  dock.append(camera);
  await Promise.resolve();
  expect(changed).toHaveBeenCalledTimes(3);
  expect(observed).toContain(camera);
  expect(observed).toContain(popup);
  expect(canvasControlBox(host, ".cs-chrome-panel")).toEqual({ x: 330, y: 250, w: 280, h: 300 });
  expect(canvasOcclusions(host)).toContainEqual({ x: 324, y: 244, w: 292, h: 312 });

  popup.remove();
  await Promise.resolve();
  expect(changed).toHaveBeenCalledTimes(4);
  expect(observed).not.toContain(popup);
  dock.remove();
  await Promise.resolve();
  expect(changed).toHaveBeenCalledTimes(5);
  expect(observed).toEqual(new Set([host]));
  stop();
  expect(observed.size).toBe(0);
  host.parentElement!.append(dock);
  await Promise.resolve();
  expect(changed).toHaveBeenCalledTimes(5);
});
