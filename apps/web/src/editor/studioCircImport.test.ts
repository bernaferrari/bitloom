import { describe, expect, it } from "vitest";
import {
  gitCircuitDoc,
  gitFolderFilename,
  importClassificationSummary,
  placeablesToGenerated,
  scaledPlaceablesToGenerated,
} from "./studioCircImport";

describe("studio circ import / git export", () => {
  it("maps raw placeables and classifies import items", () => {
    expect(
      placeablesToGenerated([
        { kind: "component", typeId: "C-AND", x: 10, y: 20, label: "A" },
        { kind: "wire", points: [0, 0, 8, 8] },
        { kind: "note" },
      ]),
    ).toEqual({
      components: [{ typeId: "C-AND", x: 10, y: 20, label: "A" }],
      wires: [
        {
          points: [
            { x: 0, y: 0 },
            { x: 8, y: 8 },
          ],
        },
      ],
    });
    expect(
      importClassificationSummary([
        { classification: "supported" },
        { classification: "supported" },
        { classification: "ignored" },
      ]),
    ).toBe("2 supported · 1 ignored");
  });

  it("scales Logisim coords onto the board origin", () => {
    expect(
      scaledPlaceablesToGenerated([
        { kind: "component", typeId: "C-LED", x: 50, y: 80 },
        { kind: "wire", points: [50, 80, 70, 80] },
      ]),
    ).toEqual({
      components: [{ typeId: "C-LED", x: 120, y: 160 }],
      wires: [
        {
          points: [
            { x: 120, y: 160 },
            { x: 140, y: 160 },
          ],
        },
      ],
    });
  });

  it("builds a git circuit doc and download name", () => {
    expect(
      gitCircuitDoc(
        "c1",
        "Main",
        [{ id: "a", typeId: "C-AND", x: 1, y: 2, rotation: 90, label: "A" }],
        [{ id: "w1", points: [0, 0, 10, 0] }],
      ),
    ).toEqual({
      id: "c1",
      name: "Main",
      components: [
        {
          id: "a",
          typeId: "C-AND",
          position: { x: 1, y: 2 },
          rotation: 90,
          properties: { label: "A" },
        },
      ],
      wires: [
        {
          id: "w1",
          points: [
            { x: 0, y: 0 },
            { x: 10, y: 0 },
          ],
        },
      ],
    });
    expect(gitFolderFilename("Signal Foundry")).toBe("signal-foundry-git-folder.txt");
  });
});
