import { describe, expect, it } from "vitest";
import {
  cameraForCircuitBounds,
  componentParticipatesInFit,
  emptyCircuitBounds,
  expandCircuitBounds,
  fitCircuitMotion,
  fitFallbackCamera,
} from "./studioFitCircuit";

describe("studio fit circuit", () => {
  it("uses the empty-board fallback when nothing is placed", () => {
    expect(
      expandCircuitBounds(
        { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
        [],
        [],
        () => ({ width: 40, height: 28 }),
      ),
    ).toEqual(emptyCircuitBounds());
  });

  it("expands bounds around components and wires", () => {
    const bounds = expandCircuitBounds(
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
      [{ x: 100, y: 80, typeId: "C-AND" }],
      [{ points: [0, 0, 40, 20] }],
      () => ({ width: 40, height: 28 }),
    );
    expect(bounds.minX).toBe(-12);
    expect(bounds.minY).toBe(-12);
    expect(bounds.maxX).toBe(164);
    expect(bounds.maxY).toBe(132);
  });

  it("frames circuit content without letting structural contract guides shrink it", () => {
    expect(componentParticipatesInFit({ typeId: "C-AND" })).toBe(true);
    expect(componentParticipatesInFit({ typeId: "C-CONTRACT" })).toBe(false);

    const bounds = expandCircuitBounds(
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
      [
        { x: 100, y: 80, typeId: "C-INPUT" },
        { x: 40, y: 20, typeId: "C-CONTRACT" },
        { x: 420, y: 80, typeId: "C-LED" },
      ],
      [],
      ({ typeId }) =>
        typeId === "C-CONTRACT" ? { width: 640, height: 400 } : { width: 28, height: 28 },
    );

    expect(bounds).toEqual({ minX: 76, minY: 56, maxX: 472, maxY: 132 });
    expect(cameraForCircuitBounds(bounds, { w: 1_200, h: 800 }, 56).zoom).toBe(2.5);
  });

  it("builds a camera target from the fitted bounds", () => {
    const camera = cameraForCircuitBounds(emptyCircuitBounds(), { w: 800, h: 600 }, 56);
    expect(camera.zoom).toBeGreaterThan(0);
    expect(Number.isFinite(camera.x)).toBe(true);
  });

  it("uses an immediate camera when motion is reduced", () => {
    expect(fitCircuitMotion(true)).toBe("immediate");
    expect(fitCircuitMotion(false)).toBe("lerp");
    expect(fitFallbackCamera()).toEqual({ x: -20, y: -10, zoom: 0.95 });
  });
});
