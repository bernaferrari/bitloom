import { describe, expect, it } from "vitest";
import {
  componentParticipatesInCanvasHit,
  studioHitComponents,
  studioHitTest,
} from "./studioHitSelection";

describe("studio canvas hit selection", () => {
  it("keeps structural contract guides from becoming giant blank-canvas targets", () => {
    expect(componentParticipatesInCanvasHit({ typeId: "C-AND" })).toBe(true);
    expect(componentParticipatesInCanvasHit({ typeId: "C-CONTRACT" })).toBe(false);

    const hits = studioHitComponents(
      [
        { id: "contract", typeId: "C-CONTRACT", x: 40, y: 20 },
        { id: "input", typeId: "C-INPUT", x: 200, y: 180 },
      ],
      (component) => (component.typeId === "C-CONTRACT" ? { w: 640, h: 400 } : { w: 28, h: 28 }),
    );

    expect(hits.map(({ id }) => id)).toEqual(["input"]);
    expect(studioHitTest({ x: 500, y: 300 }, hits, 1)).toBeNull();
    expect(studioHitTest({ x: 214, y: 194 }, hits, 1)).toBe("input");
  });
});
