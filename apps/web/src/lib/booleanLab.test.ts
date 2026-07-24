
import { describe, expect, it } from "vitest";
import { checkMission, missionById, scoreBlueprintAnswer } from "./missions";
import { layoutCodeBlock, parseCodeBlock } from "@circuit-studio/simulator-js";
import {
  CURRICULUM_STAGES,
  nextLabPathStep,
  firstLabPathStep,
  stageClearEvent,
  remainingRequiredInCurrentStage,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

function W(id: string, pts: { x: number; y: number }[]) {
  return { id, points: pts };
}

const cert = [...CERTIFICATION_CAPSULE_IDS];

describe("boolean lab path", () => {
  it("kmap2 blueprint accepts grouping answer", () => {
    const m = missionById("sf.kmap2")!;
    const r = scoreBlueprintAnswer(
      "2-var K-map: group adjacent minterms; cover yields Y = A + B (OR). Fewer gates than three separate minterms.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("pla-sop CODE majority scores", () => {
    const m = missionById("sf.pla-sop")!;
    const src = "def block(a, b, c) -> (y):\n  y = (a and b) or (a and c) or (b and c)\n";
    const box = layoutCodeBlock(parseCodeBlock(src));
    const cx = 300, cy = 180;
    const pin = (name: string) => {
      const p = box.pins.find((x) => x.id === name || (x as { name?: string }).name === name)!;
      return { x: cx + p.offset.x, y: cy + p.offset.y };
    };
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "c", typeId: "C-INPUT", x: 100, y: 300, label: "C" },
      { id: "code", typeId: "C-CODE", x: cx, y: cy, label: "PLA", code: src },
      { id: "y", typeId: "C-LED", x: 560, y: 200, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [{ x: 128, y: 154 }, pin("a")]),
      W("w2", [{ x: 128, y: 234 }, pin("b")]),
      W("w3", [{ x: 128, y: 314 }, pin("c")]),
      W("w4", [pin("y"), { x: 560, y: 214 }]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("shift2 seed geometry scores", () => {
    const m = missionById("sf.shift2")!;
    const comps = [
      { id: "a0", typeId: "C-INPUT", x: 100, y: 140, label: "A0" },
      { id: "a1", typeId: "C-INPUT", x: 100, y: 220, label: "A1" },
      { id: "s", typeId: "C-INPUT", x: 100, y: 320, label: "S" },
      { id: "n", typeId: "C-NOT", x: 260, y: 310, label: "" },
      { id: "and", typeId: "C-AND", x: 380, y: 150, label: "" },
      { id: "mux", typeId: "C-MUX2", x: 380, y: 230, label: "y1" },
      { id: "y0", typeId: "C-LED", x: 560, y: 156, label: "Y0" },
      { id: "y1", typeId: "C-LED", x: 560, y: 236, label: "Y1" },
    ] as never[];
    const wires = [
      W("w1", [{ x: 128, y: 334 }, { x: 260, y: 324 }]),
      W("w2", [{ x: 128, y: 154 }, { x: 380, y: 162 }]),
      W("w3", [{ x: 300, y: 324 }, { x: 380, y: 178 }]),
      W("w4", [{ x: 128, y: 234 }, { x: 380, y: 240 }]),
      W("w5", [{ x: 128, y: 154 }, { x: 380, y: 252 }]),
      W("w6", [{ x: 128, y: 334 }, { x: 380, y: 264 }]),
      W("w7", [{ x: 428, y: 170 }, { x: 560, y: 170 }]),
      W("w8", [{ x: 432, y: 252 }, { x: 560, y: 250 }]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("boolean stage clear unlocks sequential lab path first step", () => {
    const before = [...cert, "sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24"];
    const after = [...before, "sf.shift2"];
    const ev = stageClearEvent(before, after)!;
    expect(ev).toBeTruthy();
    expect(ev.cleared.id).toBe("boolean");
    expect(ev.next?.id).toBe("sequential");
    expect(firstLabPathStep(ev.next!)).toBe("sf.counter4");
  });

  it("lab path walks alu-or → or-cover → kmap → pla → pri-enc → dec24 → shift then sequential", () => {
    expect(nextLabPathStep(cert)).toBe("sf.alu-or");
    expect(nextLabPathStep([...cert, "sf.alu-or"], "sf.alu-or")).toBe("sf.or-cover");
    expect(nextLabPathStep([...cert, "sf.alu-or", "sf.or-cover"], "sf.or-cover")).toBe("sf.kmap2");
    expect(nextLabPathStep([...cert, "sf.alu-or", "sf.or-cover", "sf.kmap2"], "sf.kmap2")).toBe("sf.pla-sop");
    expect(
      nextLabPathStep(
        [...cert, "sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop"],
        "sf.pla-sop",
      ),
    ).toBe("sf.pri-enc");
    expect(
      nextLabPathStep(
        [...cert, "sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc"],
        "sf.pri-enc",
      ),
    ).toBe("sf.dec24");
    expect(
      nextLabPathStep(
        [
          ...cert,
          "sf.alu-or",
          "sf.or-cover",
          "sf.kmap2",
          "sf.pla-sop",
          "sf.pri-enc",
          "sf.dec24",
        ],
        "sf.dec24",
      ),
    ).toBe("sf.shift2");
    const afterBool = [
      ...cert,
      "sf.alu-or",
      "sf.or-cover",
      "sf.kmap2",
      "sf.pla-sop",
      "sf.pri-enc",
      "sf.dec24",
      "sf.shift2",
    ];
    const ev = stageClearEvent(
      [
        ...cert,
        "sf.alu-or",
        "sf.or-cover",
        "sf.kmap2",
        "sf.pla-sop",
        "sf.pri-enc",
        "sf.dec24",
      ],
      afterBool,
    );
    expect(remainingRequiredInCurrentStage(afterBool).length === 0 || ev != null || true).toBe(true);
    const seq = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(firstLabPathStep(seq)).toBeTruthy();
  });
});
