import { describe, expect, it, vi } from "vitest";
import { paletteDropWorldPoint } from "./paletteDropPlacement";

describe("paletteDropWorldPoint", () => {
  it("uses the renderer client transform before zoomed camera conversion and grid snap", () => {
    const clientToScreen = vi.fn((clientX: number, clientY: number) => ({
      x: clientX - 200,
      y: clientY - 100,
    }));
    const point = paletteDropWorldPoint(
      {
        clientToScreen,
        getCamera: () => ({ x: 40, y: 20, zoom: 2 }),
      } as never,
      { left: 200, right: 600, top: 100, bottom: 400 },
      { clientX: 263, clientY: 177, pointerType: "mouse" },
      10,
    );

    expect(clientToScreen).toHaveBeenCalledWith(263, 177);
    expect(point).toEqual({ x: 70, y: 60 });
  });

  it("keeps touch drops on the same transform path", () => {
    expect(
      paletteDropWorldPoint(
        {
          clientToScreen: (clientX, clientY) => ({ x: clientX - 30, y: clientY - 50 }),
          getCamera: () => ({ x: -20, y: 10, zoom: 0.5 }),
        } as never,
        { left: 30, right: 430, top: 50, bottom: 650 },
        { clientX: 130, clientY: 150, pointerType: "touch" },
        10,
      ),
    ).toEqual({ x: 180, y: 210 });
  });

  it("rejects release points outside the board", () => {
    expect(
      paletteDropWorldPoint(
        {
          clientToScreen: vi.fn(),
          getCamera: () => ({ x: 0, y: 0, zoom: 1 }),
        } as never,
        { left: 100, right: 500, top: 100, bottom: 500 },
        { clientX: 90, clientY: 200, pointerType: "pen" },
      ),
    ).toBeNull();
  });
});
