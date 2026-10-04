import { describe, expect, it, vi } from "vitest";
import type { CanvasRenderer } from "@signal-foundry/renderer";
import { createCameraEffects } from "./effects";

function fixture() {
  let camera = { x: 10, y: 20, zoom: 2 };
  const renderer = {
    getCamera: () => camera,
    setCamera: (value: typeof camera) => {
      camera = value;
    },
    clientToScreen: (x: number, y: number) => ({ x, y }),
  } as unknown as CanvasRenderer;
  const effects = createCameraEffects({
    renderer: () => renderer,
    viewport: () =>
      ({
        clientHeight: 600,
        getBoundingClientRect: () => ({ width: 800, height: 600 }),
      }) as HTMLElement,
    bounds: () => ({ bounds: null, selectionOnly: false }),
    onZoom: vi.fn(),
    onStatus: vi.fn(),
    onRefresh: vi.fn(),
  });
  return { effects, camera: () => camera };
}
describe("camera navigation", () => {
  it("resets zoom around the viewport center", () => {
    const { effects, camera } = fixture();
    effects.reset();
    expect(camera()).toEqual({ x: -190, y: -130, zoom: 1 });
  });
  it("normalizes line and pixel wheel units at the same anchor", () => {
    const pixel = fixture(),
      line = fixture();
    const event = {
      clientX: 200,
      clientY: 150,
      deltaX: 0,
      shiftKey: false,
      ctrlKey: false,
      preventDefault: vi.fn(),
    };
    pixel.effects.wheel({ ...event, deltaY: 48, deltaMode: 0 } as unknown as WheelEvent);
    line.effects.wheel({ ...event, deltaY: 3, deltaMode: 1 } as unknown as WheelEvent);
    expect(pixel.camera()).toEqual(line.camera());
    expect(pixel.camera().x + 200 / pixel.camera().zoom).toBeCloseTo(110);
  });
  it("pans horizontally with Shift without changing scale", () => {
    const { effects, camera } = fixture();
    effects.wheel({
      clientX: 0,
      clientY: 0,
      deltaX: 0,
      deltaY: 100,
      deltaMode: 0,
      shiftKey: true,
      preventDefault: vi.fn(),
    } as unknown as WheelEvent);
    expect(camera()).toEqual({ x: 60, y: 20, zoom: 2 });
  });
});
