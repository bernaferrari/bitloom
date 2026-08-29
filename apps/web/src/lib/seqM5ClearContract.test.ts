import { describe, expect, it } from "vitest";
import { checkMission, missionById, coachFirstFail } from "./missions";
import type { YComponent, YWire } from "@signal-foundry/collab";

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

  it("native C-HALFADD clears sf.half-add", () => {
    const m = missionById("sf.half-add")!;
    // HALFADD pins: a(0,12) b(0,32) s(56,12) c(56,32)
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 300, label: "B" },
      { id: "h", typeId: "C-HALFADD", x: 340, y: 196 },
      { id: "s", typeId: "C-LED", x: 520, y: 180, label: "Sum" },
      { id: "c", typeId: "C-LED", x: 520, y: 280, label: "Carry" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 188, y: 214 },
          { x: 260, y: 214 },
          { x: 260, y: 208 },
          { x: 340, y: 208 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 188, y: 314 },
          { x: 260, y: 314 },
          { x: 260, y: 228 },
          { x: 340, y: 228 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 396, y: 208 },
          { x: 460, y: 208 },
          { x: 460, y: 194 },
          { x: 520, y: 194 },
        ],
      },
      {
        id: "w4",
        points: [
          { x: 396, y: 228 },
          { x: 460, y: 228 },
          { x: 460, y: 294 },
          { x: 520, y: 294 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("native C-ADDER clears sf.full-add", () => {
    const m = missionById("sf.full-add")!;
    // ADDER: a(0,10) b(0,26) cin(0,42) s(64,18) cout(64,36)
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 120, y: 160, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 120, y: 240, label: "B" },
      { id: "ci", typeId: "C-INPUT", x: 120, y: 320, label: "Cin" },
      { id: "fa", typeId: "C-ADDER", x: 320, y: 180 },
      { id: "s", typeId: "C-LED", x: 520, y: 170, label: "Sum" },
      { id: "co", typeId: "C-LED", x: 520, y: 260, label: "Cout" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 148, y: 174 },
          { x: 240, y: 174 },
          { x: 240, y: 190 },
          { x: 320, y: 190 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 148, y: 254 },
          { x: 240, y: 254 },
          { x: 240, y: 206 },
          { x: 320, y: 206 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 148, y: 334 },
          { x: 240, y: 334 },
          { x: 240, y: 222 },
          { x: 320, y: 222 },
        ],
      },
      {
        id: "w4",
        points: [
          { x: 384, y: 198 },
          { x: 460, y: 198 },
          { x: 460, y: 184 },
          { x: 520, y: 184 },
        ],
      },
      {
        id: "w5",
        points: [
          { x: 384, y: 216 },
          { x: 460, y: 216 },
          { x: 460, y: 274 },
          { x: 520, y: 274 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("sf.piso2 load then shift clears SOUT", () => {
    const m = missionById("sf.piso2")!;
    // r1=MSB SOUT, r0=LSB; LOAD mux: D = LOAD ? parallel : shift
    // MUX2: Y = S?B:A → a=shift, b=par, s=LOAD
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 80, y: 120, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 80, y: 220, label: "B" },
      { id: "ld", typeId: "C-INPUT", x: 80, y: 320, label: "LOAD" },
      { id: "clk", typeId: "C-INPUT", x: 80, y: 400, label: "CLK" },
      { id: "z0", typeId: "C-INPUT", x: 80, y: 480, label: "Z0" },
      { id: "mx1", typeId: "C-MUX2", x: 240, y: 140 },
      { id: "mx0", typeId: "C-MUX2", x: 240, y: 260 },
      { id: "r1", typeId: "C-REGISTER", x: 400, y: 140 },
      { id: "r0", typeId: "C-REGISTER", x: 400, y: 260 },
      { id: "sout", typeId: "C-LED", x: 560, y: 140, label: "SOUT" },
    ] as never[];
    // MUX2 pins: a(0,10) b(0,22) s(0,34) y(52,22)
    // REGISTER: d(0,12) clk(0,28) q(56,20)
    const wires = [
      // A → mx1.b (parallel)
      {
        id: "w1",
        points: [
          { x: 108, y: 134 },
          { x: 180, y: 134 },
          { x: 180, y: 162 },
          { x: 240, y: 162 },
        ],
      },
      // r0.q → mx1.a (shift)
      {
        id: "w2",
        points: [
          { x: 456, y: 280 },
          { x: 200, y: 280 },
          { x: 200, y: 150 },
          { x: 240, y: 150 },
        ],
      },
      // LOAD → mx1.s
      {
        id: "w3",
        points: [
          { x: 108, y: 334 },
          { x: 180, y: 334 },
          { x: 180, y: 174 },
          { x: 240, y: 174 },
        ],
      },
      // mx1.y → r1.d
      {
        id: "w4",
        points: [
          { x: 292, y: 162 },
          { x: 360, y: 162 },
          { x: 360, y: 152 },
          { x: 400, y: 152 },
        ],
      },
      // B → mx0.b
      {
        id: "w5",
        points: [
          { x: 108, y: 234 },
          { x: 180, y: 234 },
          { x: 180, y: 282 },
          { x: 240, y: 282 },
        ],
      },
      // Z0 → mx0.a (shift 0)
      {
        id: "w6",
        points: [
          { x: 108, y: 494 },
          { x: 180, y: 494 },
          { x: 180, y: 270 },
          { x: 240, y: 270 },
        ],
      },
      // LOAD → mx0.s
      {
        id: "w7",
        points: [
          { x: 108, y: 334 },
          { x: 200, y: 334 },
          { x: 200, y: 294 },
          { x: 240, y: 294 },
        ],
      },
      // mx0.y → r0.d
      {
        id: "w8",
        points: [
          { x: 292, y: 282 },
          { x: 360, y: 282 },
          { x: 360, y: 272 },
          { x: 400, y: 272 },
        ],
      },
      // CLK → r1.clk, r0.clk
      {
        id: "w9",
        points: [
          { x: 108, y: 414 },
          { x: 360, y: 414 },
          { x: 360, y: 168 },
          { x: 400, y: 168 },
        ],
      },
      {
        id: "w10",
        points: [
          { x: 108, y: 414 },
          { x: 380, y: 414 },
          { x: 380, y: 288 },
          { x: 400, y: 288 },
        ],
      },
      // r1.q → SOUT
      {
        id: "w11",
        points: [
          { x: 456, y: 160 },
          { x: 560, y: 160 },
          { x: 560, y: 154 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("native C-DEMUX12 clears sf.demux12", () => {
    const m = missionById("sf.demux12");
    if (!m) return;
    // DEMUX12: d(0,14) s(0,30) y0(56,14) y1(56,30)
    const comps = [
      { id: "d", typeId: "C-INPUT", x: 140, y: 200, label: "D" },
      { id: "s", typeId: "C-INPUT", x: 140, y: 300, label: "S" },
      { id: "dx", typeId: "C-DEMUX12", x: 320, y: 196 },
      { id: "y0", typeId: "C-LED", x: 500, y: 180, label: "Y0" },
      { id: "y1", typeId: "C-LED", x: 500, y: 280, label: "Y1" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 168, y: 214 },
          { x: 240, y: 214 },
          { x: 240, y: 210 },
          { x: 320, y: 210 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 168, y: 314 },
          { x: 240, y: 314 },
          { x: 240, y: 226 },
          { x: 320, y: 226 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 376, y: 210 },
          { x: 440, y: 210 },
          { x: 440, y: 194 },
          { x: 500, y: 194 },
        ],
      },
      {
        id: "w4",
        points: [
          { x: 376, y: 226 },
          { x: 440, y: 226 },
          { x: 440, y: 294 },
          { x: 500, y: 294 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("native C-JKFF clears sf.jk-ff multi-step", () => {
    const m = missionById("sf.jk-ff")!;
    // JKFF pins: j(0,12) k(0,24) clk(0,36) q(60,24)
    const comps = [
      { id: "j", typeId: "C-INPUT", x: 120, y: 160, label: "J" },
      { id: "k", typeId: "C-INPUT", x: 120, y: 240, label: "K" },
      { id: "clk", typeId: "C-INPUT", x: 120, y: 320, label: "CLK" },
      { id: "ff", typeId: "C-JKFF", x: 320, y: 180 },
      { id: "q", typeId: "C-LED", x: 520, y: 190, label: "Q" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 148, y: 174 },
          { x: 240, y: 174 },
          { x: 240, y: 192 },
          { x: 320, y: 192 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 148, y: 254 },
          { x: 240, y: 254 },
          { x: 240, y: 204 },
          { x: 320, y: 204 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 148, y: 334 },
          { x: 240, y: 334 },
          { x: 240, y: 216 },
          { x: 320, y: 216 },
        ],
      },
      {
        id: "w4",
        points: [
          { x: 380, y: 204 },
          { x: 520, y: 204 },
          { x: 520, y: 204 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("native C-SR clears sf.sr-nor hold sequence", () => {
    const m = missionById("sf.sr-nor")!;
    // SR: s(0,12) r(0,28) q(56,20)
    const comps = [
      { id: "s", typeId: "C-INPUT", x: 140, y: 180, label: "S" },
      { id: "r", typeId: "C-INPUT", x: 140, y: 280, label: "R" },
      { id: "sr", typeId: "C-SR", x: 320, y: 196 },
      { id: "q", typeId: "C-LED", x: 500, y: 196, label: "Q" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 168, y: 194 },
          { x: 240, y: 194 },
          { x: 240, y: 208 },
          { x: 320, y: 208 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 168, y: 294 },
          { x: 240, y: 294 },
          { x: 240, y: 224 },
          { x: 320, y: 224 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 376, y: 216 },
          { x: 500, y: 216 },
          { x: 500, y: 210 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("native C-DECODER24 clears sf.dec24", () => {
    const m = missionById("sf.dec24")!;
    // DECODER24: a(0,16) b(0,40) y0(64,10) y1(64,22) y2(64,34) y3(64,46)
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 120, y: 180, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 120, y: 300, label: "B" },
      { id: "d", typeId: "C-DECODER24", x: 300, y: 180 },
      { id: "y0", typeId: "C-LED", x: 500, y: 140, label: "Y0" },
      { id: "y1", typeId: "C-LED", x: 500, y: 200, label: "Y1" },
      { id: "y2", typeId: "C-LED", x: 500, y: 260, label: "Y2" },
      { id: "y3", typeId: "C-LED", x: 500, y: 320, label: "Y3" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 148, y: 194 },
          { x: 220, y: 194 },
          { x: 220, y: 196 },
          { x: 300, y: 196 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 148, y: 314 },
          { x: 220, y: 314 },
          { x: 220, y: 220 },
          { x: 300, y: 220 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 364, y: 190 },
          { x: 430, y: 190 },
          { x: 430, y: 154 },
          { x: 500, y: 154 },
        ],
      },
      {
        id: "w4",
        points: [
          { x: 364, y: 202 },
          { x: 430, y: 202 },
          { x: 430, y: 214 },
          { x: 500, y: 214 },
        ],
      },
      {
        id: "w5",
        points: [
          { x: 364, y: 214 },
          { x: 430, y: 214 },
          { x: 430, y: 274 },
          { x: 500, y: 274 },
        ],
      },
      {
        id: "w6",
        points: [
          { x: 364, y: 226 },
          { x: 430, y: 226 },
          { x: 430, y: 334 },
          { x: 500, y: 334 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });
});
