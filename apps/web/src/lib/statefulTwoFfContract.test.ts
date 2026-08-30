import { describe, expect, it } from "vitest";
import { checkMission, missionById, coachFirstFail } from "./missions";
import type { YComponent, YWire } from "@signal-foundry/collab";

/**
 * Pin-accurate 2-FF synchronizer matching hierarchyElab layouts:
 *   C-INPUT  out @ (28,14)
 *   C-REGISTER d(0,12) clk(0,28) q(56,20)
 *   C-OUTPUT / C-LED in @ (0,14)
 *
 * ASYNC → r0.D → r0.Q = S1 → r1.D → r1.Q = SYNC, shared CLK.
 */
function twoFfBoard(): { comps: YComponent[]; wires: YWire[] } {
  const comps: YComponent[] = [
    { id: "async", typeId: "C-INPUT", x: 120, y: 200, label: "ASYNC" } as never,
    { id: "clk", typeId: "C-INPUT", x: 120, y: 320, label: "CLK" } as never,
    { id: "r0", typeId: "C-REGISTER", x: 280, y: 196 } as never,
    { id: "r1", typeId: "C-REGISTER", x: 440, y: 196 } as never,
    { id: "s1", typeId: "C-LED", x: 360, y: 120, label: "S1" } as never,
    { id: "sync", typeId: "C-LED", x: 600, y: 196, label: "SYNC" } as never,
  ];
  const wires: YWire[] = [
    // ASYNC.y (148,214) → r0.d (280,208)
    {
      id: "w1",
      points: [
        { x: 148, y: 214 },
        { x: 220, y: 214 },
        { x: 220, y: 208 },
        { x: 280, y: 208 },
      ],
    } as never,
    // CLK.y (148,334) → r0.clk (280,224)
    {
      id: "w2",
      points: [
        { x: 148, y: 334 },
        { x: 240, y: 334 },
        { x: 240, y: 224 },
        { x: 280, y: 224 },
      ],
    } as never,
    // r0.q (336,216) → r1.d (440,208)
    {
      id: "w3",
      points: [
        { x: 336, y: 216 },
        { x: 400, y: 216 },
        { x: 400, y: 208 },
        { x: 440, y: 208 },
      ],
    } as never,
    // CLK → r1.clk (440,224)
    {
      id: "w4",
      points: [
        { x: 148, y: 334 },
        { x: 400, y: 334 },
        { x: 400, y: 224 },
        { x: 440, y: 224 },
      ],
    } as never,
    // r0.q → S1.a (360,134)
    {
      id: "w5",
      points: [
        { x: 336, y: 216 },
        { x: 336, y: 134 },
        { x: 360, y: 134 },
      ],
    } as never,
    // r1.q (496,216) → SYNC.a (600,210)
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

function dLatchBoard(): { comps: YComponent[]; wires: YWire[] } {
  // Native C-LATCH: d(0,12) en(0,28) q(56,20) — same as REGISTER pin layout
  const comps: YComponent[] = [
    { id: "d", typeId: "C-INPUT", x: 120, y: 200, label: "D" } as never,
    { id: "en", typeId: "C-INPUT", x: 120, y: 280, label: "EN" } as never,
    { id: "lat", typeId: "C-LATCH", x: 280, y: 196 } as never,
    { id: "q", typeId: "C-LED", x: 440, y: 196, label: "Q" } as never,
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
        { x: 148, y: 294 },
        { x: 220, y: 294 },
        { x: 220, y: 224 },
        { x: 280, y: 224 },
      ],
    } as never,
    {
      id: "w3",
      points: [
        { x: 336, y: 216 },
        { x: 440, y: 216 },
        { x: 440, y: 210 },
      ],
    } as never,
  ];
  return { comps, wires };
}

describe("stateful two-ff checker", () => {
  it("empty Living Device fails with structure coach", () => {
    const m = missionById("sf.two-ff")!;
    const r = checkMission(m, [], []);
    expect(r.ok).toBe(false);
    expect(r.message || coachFirstFail(r, m)).toMatch(/2-FF|REGISTER|Living Device/i);
  });

  it("fully wired 2-FF passes multi-step hold on one engine", () => {
    const m = missionById("sf.two-ff")!;
    const { comps, wires } = twoFfBoard();
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
    expect(r.message || "").toMatch(/hold|State|sequential|steps/i);
  });

  it("partial chain fails (only one register)", () => {
    const m = missionById("sf.two-ff")!;
    const comps: YComponent[] = [
      { id: "async", typeId: "C-INPUT", x: 120, y: 200, label: "ASYNC" } as never,
      { id: "clk", typeId: "C-INPUT", x: 120, y: 320, label: "CLK" } as never,
      { id: "r0", typeId: "C-REGISTER", x: 280, y: 196 } as never,
      { id: "s1", typeId: "C-LED", x: 400, y: 196, label: "S1" } as never,
      { id: "sync", typeId: "C-LED", x: 480, y: 196, label: "SYNC" } as never,
    ];
    const r = checkMission(m, comps, []);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/two REGISTER|2-FF/i);
  });
});

describe("stateful d-latch checker", () => {
  it("native C-LATCH holds across EN fall", () => {
    const m = missionById("sf.d-latch")!;
    const { comps, wires } = dLatchBoard();
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("empty d-latch fails structure", () => {
    const m = missionById("sf.d-latch")!;
    const r = checkMission(m, [], []);
    expect(r.ok).toBe(false);
  });
});
