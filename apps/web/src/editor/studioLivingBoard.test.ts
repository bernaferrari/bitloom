import { describe, expect, it } from "vitest";
import {
  livingBoardGateCount,
  livingBoardSealedChips,
  livingEmittersFromComponents,
  packedValuesAsStrings,
  showFullRailChromeDecision,
} from "./studioLivingBoard";

describe("studio living board", () => {
  it("maps LED/PIXEL/OUTPUT pins onto living emitters", () => {
    expect(
      livingEmittersFromComponents(
        [
          { id: "led", typeId: "C-LED", x: 8, y: 16 },
          { id: "and", typeId: "C-AND", x: 0, y: 0 },
        ],
        { "led.y": "n1" },
      ),
    ).toEqual([{ id: "led", typeId: "C-LED", x: 8, y: 16, nodeKey: "n1" }]);
  });

  it("counts sealed chips and non-IO gates", () => {
    const comps = [
      { typeId: "C-SUBCIRCUIT" },
      { typeId: "C-AND" },
      { typeId: "C-INPUT" },
      { typeId: "C-LED" },
    ];
    expect(livingBoardSealedChips(comps)).toBe(1);
    expect(livingBoardGateCount(comps)).toBe(1);
  });

  it("joins packed bits and hides rail chrome on focus/primary coach", () => {
    expect(packedValuesAsStrings({ n1: { bits: ["1", "0"] } })).toEqual({ n1: "10" });
    expect(
      showFullRailChromeDecision({
        focusChrome: false,
        mode: "auto",
        certDone: 4,
        hasPrimaryAssembleCoach: true,
        certificationComplete: false,
      }),
    ).toBe(false);
    expect(
      showFullRailChromeDecision({
        focusChrome: false,
        mode: "auto",
        certDone: 5,
        hasPrimaryAssembleCoach: false,
        certificationComplete: false,
      }),
    ).toBe(true);
  });
});
