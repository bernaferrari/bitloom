import { describe, expect, it } from "vitest";
import { checkMission, missionById, scoreBlueprintAnswer } from "./missions";
import { nextCertificationId } from "./campaignPaths";

function W(id: string, pts: { x: number; y: number }[]) {
  return { id, points: pts };
}

describe("cert late blueprints and seq", () => {
  it("or-static blueprint accepts De Morgan answer", () => {
    const m = missionById("sf.or-static")!;
    const r = scoreBlueprintAnswer(
      "Y is 0 only when both inputs are 0. De Morgan: NOT(NOT A AND NOT B).",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("voltage blueprint accepts valid-level answer", () => {
    const m = missionById("sf.voltage")!;
    const r = scoreBlueprintAnswer(
      "0.4V is a valid 0. 2.0V is invalid. VOH=3.5 cannot meet VIH=4.0 — no noise margin.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("fsm-door blueprint needs state", () => {
    const m = missionById("sf.fsm-door")!;
    expect(m.scaffold).toBe("blueprint");
    const r = scoreBlueprintAnswer(
      "Combinational cannot remember a previous input — the door needs state/memory (a register memory history bit) so open depends on history, not A alone.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("reg-hold seed geometry pin-to-pin", () => {
    const m = missionById("sf.reg-hold")!;
    const comps = [
      { id: "d", typeId: "C-INPUT", x: 180, y: 200, label: "D" },
      { id: "c", typeId: "C-INPUT", x: 180, y: 280, label: "CLK" },
      { id: "r", typeId: "C-REGISTER", x: 360, y: 202, label: "hold" },
      { id: "q", typeId: "C-LED", x: 560, y: 208, label: "Q" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 208, y: 214 },
        { x: 360, y: 214 },
      ]),
      W("w2", [
        { x: 208, y: 294 },
        { x: 360, y: 230 },
      ]),
      W("w3", [
        { x: 416, y: 222 },
        { x: 560, y: 222 },
      ]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.missingInputs?.length ?? 0).toBe(0);
    expect(r.missingOutputs?.length ?? 0).toBe(0);
    expect(r.ok, r.message).toBe(true);
  });

  it("fsm-toggle seed holds toggle vectors", () => {
    const m = missionById("sf.fsm-toggle")!;
    const comps = [
      { id: "t", typeId: "C-INPUT", x: 140, y: 190, label: "T" },
      { id: "c", typeId: "C-INPUT", x: 140, y: 290, label: "CLK" },
      { id: "x", typeId: "C-XOR", x: 320, y: 188, label: "" },
      { id: "r", typeId: "C-REGISTER", x: 480, y: 192, label: "Qreg" },
      { id: "q", typeId: "C-LED", x: 640, y: 198, label: "Q" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 168, y: 204 },
        { x: 320, y: 200 },
      ]),
      W("w2", [
        { x: 168, y: 304 },
        { x: 480, y: 220 },
      ]),
      W("w3", [
        { x: 368, y: 208 },
        { x: 480, y: 204 },
      ]),
      W("w4", [
        { x: 536, y: 212 },
        { x: 640, y: 212 },
      ]),
      W("w5", [
        { x: 536, y: 212 },
        { x: 320, y: 216 },
      ]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.missingInputs?.length ?? 0).toBe(0);
    expect(r.ok, r.message).toBe(true);
  });

  it("cert order after cmos is or-static then voltage", () => {
    const base = [
      "sf.blink",
      "sf.and",
      "sf.mux21",
      "sf.half-add",
      "sf.full-add",
      "sf.cmp-eq",
      "sf.code-and",
      "sf.cmos-inv",
    ];
    expect(nextCertificationId(base)).toBe("sf.or-static");
    expect(nextCertificationId([...base, "sf.or-static"])).toBe("sf.voltage");
    expect(nextCertificationId([...base, "sf.or-static", "sf.voltage"])).toBe("sf.fsm-door");
  });
});
