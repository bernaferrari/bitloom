import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import { layoutCodeBlock, parseCodeBlock } from "@signal-foundry/simulator-js";
import { nextCertificationId } from "./campaignPaths";

function W(id: string, pts: { x: number; y: number }[]) {
  return { id, points: pts };
}

describe("cert mid seeds", () => {
  it("cmp-eq XNOR geometry holds", () => {
    const m = missionById("sf.cmp-eq")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 280, label: "B" },
      { id: "x", typeId: "C-XOR", x: 360, y: 220, label: "" },
      { id: "n", typeId: "C-NOT", x: 480, y: 228, label: "" },
      { id: "y", typeId: "C-LED", x: 620, y: 228, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 208, y: 214 },
        { x: 360, y: 232 },
      ]),
      W("w2", [
        { x: 208, y: 294 },
        { x: 360, y: 248 },
      ]),
      W("w3", [
        { x: 408, y: 240 },
        { x: 480, y: 242 },
      ]),
      W("w4", [
        { x: 520, y: 242 },
        { x: 620, y: 242 },
      ]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("code-and C-CODE seed holds", () => {
    const m = missionById("sf.code-and")!;
    const src = "def block(a, b) -> (y):\n  y = a and b\n";
    const box = layoutCodeBlock(parseCodeBlock(src));
    const cx = 340,
      cy = 220;
    const pin = (name: string) => {
      const p = box.pins.find((x) => x.id === name || (x as { name?: string }).name === name)!;
      return { x: cx + p.offset.x, y: cy + p.offset.y };
    };
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 280, label: "B" },
      { id: "code", typeId: "C-CODE", x: cx, y: cy, label: "CODE", code: src },
      { id: "y", typeId: "C-LED", x: 560, y: 234, label: "Y" },
    ] as never[];
    const pa = pin("a"),
      pb = pin("b"),
      py = pin("y");
    const wires = [
      W("w1", [{ x: 188, y: 214 }, pa]),
      W("w2", [{ x: 188, y: 294 }, pb]),
      W("w3", [py, { x: 560, y: 248 }]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("cert order after full-add is cmp-eq then code-and", () => {
    const base = ["sf.blink", "sf.and", "sf.mux21", "sf.half-add", "sf.full-add"];
    expect(nextCertificationId(base)).toBe("sf.cmp-eq");
    expect(nextCertificationId([...base, "sf.cmp-eq"])).toBe("sf.code-and");
    expect(nextCertificationId([...base, "sf.cmp-eq", "sf.code-and"])).toBe("sf.cmos-inv");
  });
});
