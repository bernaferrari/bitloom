import { describe, expect, it } from "vitest";
import { checkMission, missionById, coachFirstFail } from "./missions";
import type { YComponent, YWire } from "@circuit-studio/collab";

/** C-INPUT out (28,14), C-REGISTER/TFF d|t(0,12) clk(0,28) q(56,20), C-LED in (0,14) */

function tFfNativeBoard(): { comps: YComponent[]; wires: YWire[] } {
  const comps: YComponent[] = [
    { id: "t", typeId: "C-INPUT", x: 160, y: 200, label: "T" } as never,
    { id: "clk", typeId: "C-INPUT", x: 160, y: 300, label: "CLK" } as never,
    { id: "ff", typeId: "C-TFF", x: 340, y: 196 } as never,
    { id: "q", typeId: "C-LED", x: 520, y: 196, label: "Q" } as never,
  ];
  const wires: YWire[] = [
    {
      id: "w1",
      points: [
        { x: 188, y: 214 },
        { x: 260, y: 214 },
        { x: 260, y: 208 },
        { x: 340, y: 208 },
      ],
    } as never,
    {
      id: "w2",
      points: [
        { x: 188, y: 314 },
        { x: 260, y: 314 },
        { x: 260, y: 224 },
        { x: 340, y: 224 },
      ],
    } as never,
    {
      id: "w3",
      points: [
        { x: 396, y: 216 },
        { x: 520, y: 216 },
        { x: 520, y: 210 },
      ],
    } as never,
  ];
  return { comps, wires };
}

function sipo2Board(): { comps: YComponent[]; wires: YWire[] } {
  // DIN → r1 → r0, shared CLK; Q1=r1.Q, Q0=r0.Q
  const comps: YComponent[] = [
    { id: "din", typeId: "C-INPUT", x: 120, y: 200, label: "DIN" } as never,
    { id: "clk", typeId: "C-INPUT", x: 120, y: 320, label: "CLK" } as never,
    { id: "r1", typeId: "C-REGISTER", x: 280, y: 196 } as never,
    { id: "r0", typeId: "C-REGISTER", x: 440, y: 196 } as never,
    { id: "q1", typeId: "C-LED", x: 360, y: 120, label: "Q1" } as never,
    { id: "q0", typeId: "C-LED", x: 600, y: 196, label: "Q0" } as never,
  ];
  const wires: YWire[] = [
    {
      id: "w1",
      points: [
        { x: 148, y: 214 },
        { x: 220, y: 214 },
        { x: 220, y: 208 },
        { x: 280, y: 208 },
      ],
    } as never,
    {
      id: "w2",
      points: [
        { x: 148, y: 334 },
        { x: 240, y: 334 },
        { x: 240, y: 224 },
        { x: 280, y: 224 },
      ],
    } as never,
    {
      id: "w3",
      points: [
        { x: 336, y: 216 },
        { x: 400, y: 216 },
        { x: 400, y: 208 },
        { x: 440, y: 208 },
      ],
    } as never,
    {
      id: "w4",
      points: [
        { x: 148, y: 334 },
        { x: 400, y: 334 },
        { x: 400, y: 224 },
        { x: 440, y: 224 },
      ],
    } as never,
    {
      id: "w5",
      points: [
        { x: 336, y: 216 },
        { x: 336, y: 134 },
        { x: 360, y: 134 },
      ],
    } as never,
    {
      id: "w6",
      points: [
        { x: 496, y: 216 },
        { x: 600, y: 216 },
        { x: 600, y: 210 },
      ],
    } as never,
  ];
  return { comps, wires };
}

function porSyncBoard(): { comps: YComponent[]; wires: YWire[] } {
  // PORn → r0 → r1 → RUN
  const comps: YComponent[] = [
    { id: "por", typeId: "C-INPUT", x: 120, y: 200, label: "PORn" } as never,
    { id: "clk", typeId: "C-INPUT", x: 120, y: 320, label: "CLK" } as never,
    { id: "r0", typeId: "C-REGISTER", x: 280, y: 196 } as never,
    { id: "r1", typeId: "C-REGISTER", x: 440, y: 196 } as never,
    { id: "run", typeId: "C-LED", x: 600, y: 196, label: "RUN" } as never,
  ];
  const wires: YWire[] = [
    {
      id: "w1",
      points: [
        { x: 148, y: 214 },
        { x: 220, y: 214 },
        { x: 220, y: 208 },
        { x: 280, y: 208 },
      ],
    } as never,
    {
      id: "w2",
      points: [
        { x: 148, y: 334 },
        { x: 240, y: 334 },
        { x: 240, y: 224 },
        { x: 280, y: 224 },
      ],
    } as never,
    {
      id: "w3",
      points: [
        { x: 336, y: 216 },
        { x: 400, y: 216 },
        { x: 400, y: 208 },
        { x: 440, y: 208 },
      ],
    } as never,
    {
      id: "w4",
      points: [
        { x: 148, y: 334 },
        { x: 400, y: 334 },
        { x: 400, y: 224 },
        { x: 440, y: 224 },
      ],
    } as never,
    {
      id: "w5",
      points: [
        { x: 496, y: 216 },
        { x: 600, y: 216 },
        { x: 600, y: 210 },
      ],
    } as never,
  ];
  return { comps, wires };
}

describe("M5 sequential clear contracts", () => {
  it("native C-TFF clears sf.t-ff multi-step toggle", () => {
    const m = missionById("sf.t-ff")!;
    const { comps, wires } = tFfNativeBoard();
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("sf.t-ff empty fails structure", () => {
    const m = missionById("sf.t-ff")!;
    const r = checkMission(m, [], []);
    expect(r.ok).toBe(false);
    expect(r.message || coachFirstFail(r, m)).toMatch(/T-FF|REGISTER|XOR|Living Device/i);
  });

  it("sf.sipo2 two-reg chain clears shift vectors", () => {
    const m = missionById("sf.sipo2")!;
    const { comps, wires } = sipo2Board();
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("sf.por-sync 2-FF clears RUN lag", () => {
    const m = missionById("sf.por-sync")!;
    const { comps, wires } = porSyncBoard();
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });
});
