import { describe, expect, it } from "vitest";
import {
  acceptDraftPlacement,
  acceptSnapshotPlacement,
  fsmBuiltToOps,
  placementFromOps,
} from "./studioPlaceOps";

describe("studio place / accept leftover", () => {
  it("filters circuit ops into generated placement", () => {
    expect(
      placementFromOps([
        { kind: "component", typeId: "C-AND", x: 8, y: 16, label: "A" },
        { kind: "component", typeId: "C-OR" },
        {
          kind: "wire",
          points: [
            { x: 0, y: 0 },
            { x: 8, y: 0 },
          ],
        },
        { kind: "wire", points: [{ x: 0, y: 0 }] },
      ]),
    ).toEqual({
      components: [{ typeId: "C-AND", x: 8, y: 16, label: "A" }],
      wires: [
        {
          points: [
            { x: 0, y: 0 },
            { x: 8, y: 0 },
          ],
        },
      ],
    });
  });

  it("rebuilds FSM ops and accept placements from flat wire points", () => {
    expect(
      fsmBuiltToOps({
        components: [{ typeId: "C-DFF", x: 1, y: 2, label: "Q" }],
        wires: [{ points: [0, 0, 8, 0] }],
      }),
    ).toEqual([
      { kind: "component", typeId: "C-DFF", x: 1, y: 2, label: "Q" },
      {
        kind: "wire",
        points: [
          { x: 0, y: 0 },
          { x: 8, y: 0 },
        ],
      },
    ]);
    expect(
      acceptSnapshotPlacement({
        components: [{ typeId: "C-NOT", x: 4, y: 4, label: "N" }],
        wires: [{ points: [0, 0, 4, 0] }],
      }),
    ).toEqual({
      components: [{ typeId: "C-NOT", x: 4, y: 4, label: "N" }],
      wires: [
        {
          points: [
            { x: 0, y: 0 },
            { x: 4, y: 0 },
          ],
        },
      ],
    });
    expect(
      acceptDraftPlacement(
        {
          components: [
            { id: "a", typeId: "C-AND", x: 0, y: 0 },
            { id: "b", typeId: "C-OR", x: 8, y: 0 },
          ],
          wires: [{ points: [0, 0, 8, 0] }],
        },
        ["a"],
        true,
      ),
    ).toEqual({
      components: [{ typeId: "C-AND", x: 0, y: 0 }],
      wires: [],
    });
  });
});
