import { describe, expect, it } from "vitest";
import { debugBoardSnapshot, visibleBoardComponents } from "./studioDebugBoard";

describe("studio debug board leftover", () => {
  it("returns no-binding when the document is not mounted", () => {
    expect(debugBoardSnapshot({ bindingReady: false })).toEqual({ err: "no binding" });
  });

  it("hides parts on other layers unless ghosting is on", () => {
    const parts = [
      { id: "a", typeId: "C-AND", label: "A", layerId: "L0" },
      { id: "b", typeId: "C-OR", label: "B", layerId: "L1" },
    ];
    expect(
      visibleBoardComponents(parts, "L0", false, [
        { id: "L0", visible: true },
        { id: "L1", visible: true },
      ]).map((part) => part.id),
    ).toEqual(["a"]);
    expect(
      visibleBoardComponents(parts, "L0", true, [
        { id: "L0", visible: true },
        { id: "L1", visible: false },
      ]).map((part) => part.id),
    ).toEqual(["a"]);
  });

  it("includes mission check output and camera when bound", () => {
    const snap = debugBoardSnapshot({
      bindingReady: true,
      components: [{ id: "n1", typeId: "C-NOT", label: "N", layerId: "L0" }],
      wires: [{ id: "w1" }],
      layers: [{ id: "L0", visible: true }],
      activeLayerId: "L0",
      ghostOtherLayers: false,
      missionId: "sf.and",
      check: () => ({ ok: true }),
      camera: { x: 1, y: 2, zoom: 1 },
      tool: "select",
      hasRenderer: true,
      sceneComps: [{ typeId: "C-NOT", x: 0, y: 0, width: 40, height: 28, label: "N" }],
      sceneWires: [
        {
          points: [
            { x: 0, y: 0 },
            { x: 8, y: 0 },
          ],
        },
      ],
      predictionLocked: true,
    });
    expect(snap).toMatchObject({
      missionId: "sf.and",
      n: 1,
      nWire: 1,
      nVisible: 1,
      pred: true,
      result: { ok: true },
    });
  });
});
