import { describe, expect, it } from "vitest";
import { checkMission, missionById, coachFirstFail } from "./missions";
import { shouldArmWireAfterPlace, scaffoldMissingTaughtGate } from "./firstHour";

/** Pin-to-pin geometry matching the pre-refactor AND seed (sim unions endpoints). */
const andComps = [
  { id: "a", typeId: "C-INPUT", x: 200, y: 200, label: "A" },
  { id: "b", typeId: "C-INPUT", x: 200, y: 280, label: "B" },
  { id: "g", typeId: "C-AND", x: 380, y: 232, label: "" },
  { id: "y", typeId: "C-LED", x: 560, y: 238, label: "Y" },
] as never[];

const andWires = [
  {
    id: "w1",
    points: [
      { x: 228, y: 214 },
      { x: 300, y: 214 },
      { x: 300, y: 244 },
      { x: 380, y: 244 },
    ],
  },
  {
    id: "w2",
    points: [
      { x: 228, y: 294 },
      { x: 300, y: 294 },
      { x: 300, y: 260 },
      { x: 380, y: 260 },
    ],
  },
  {
    id: "w3",
    points: [
      { x: 428, y: 252 },
      { x: 560, y: 252 },
    ],
  },
] as never[];

describe("sf.and clear contract", () => {
  it("fully wired AND passes structure (MIT build path)", () => {
    const m = missionById("sf.and")!;
    expect(shouldArmWireAfterPlace(m, "C-AND", [{ typeId: "C-AND" }])).toBe(true);
    expect(scaffoldMissingTaughtGate(m, andComps)).toBe(false);
    const r = checkMission(m, andComps, andWires);
    expect(r.ok, r.message).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("partial wire still fails with actionable coach", () => {
    const m = missionById("sf.and")!;
    const r = checkMission(m, andComps, andWires.slice(0, 1) as never[]);
    expect(r.ok).toBe(false);
    // either truth fail or structure — never silent
    expect((r.message || coachFirstFail(r, m)).length).toBeGreaterThan(0);
  });
});

describe("sf.mux21 clear contract", () => {
  it("fully wired MUX2 passes structure", () => {
    const m = missionById("sf.mux21")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 180, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 240, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 160, y: 300, label: "S" },
      { id: "m", typeId: "C-MUX2", x: 360, y: 196, label: "" },
      { id: "y", typeId: "C-LED", x: 560, y: 204, label: "Y" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 188, y: 194 },
          { x: 300, y: 194 },
          { x: 300, y: 206 },
          { x: 360, y: 206 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 188, y: 254 },
          { x: 300, y: 254 },
          { x: 300, y: 218 },
          { x: 360, y: 218 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 188, y: 314 },
          { x: 300, y: 314 },
          { x: 300, y: 230 },
          { x: 360, y: 230 },
        ],
      },
      {
        id: "w4",
        points: [
          { x: 412, y: 218 },
          { x: 560, y: 218 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });
});

describe("sf.half-add clear contract", () => {
  it("XOR+AND pin-to-pin passes Sum/Carry", () => {
    const m = missionById("sf.half-add")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
      { id: "x", typeId: "C-XOR", x: 360, y: 188, label: "" },
      { id: "and", typeId: "C-AND", x: 360, y: 288, label: "" },
      { id: "sum", typeId: "C-LED", x: 560, y: 194, label: "Sum" },
      { id: "c", typeId: "C-LED", x: 560, y: 294, label: "Carry" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 208, y: 214 },
          { x: 360, y: 200 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 208, y: 214 },
          { x: 360, y: 300 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 208, y: 314 },
          { x: 360, y: 216 },
        ],
      },
      {
        id: "w4",
        points: [
          { x: 208, y: 314 },
          { x: 360, y: 316 },
        ],
      },
      {
        id: "w5",
        points: [
          { x: 408, y: 208 },
          { x: 560, y: 208 },
        ],
      },
      {
        id: "w6",
        points: [
          { x: 408, y: 308 },
          { x: 560, y: 308 },
        ],
      },
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });
});
