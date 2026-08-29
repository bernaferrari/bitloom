import { describe, expect, it } from "vitest";
import { checkMission, missionById } from "./missions";
import { nextCertificationId } from "./campaignPaths";

/** Build Y-wire list from object points (as starterSeeds addWire receives). */
function W(id: string, pts: { x: number; y: number }[]) {
  return { id, points: pts };
}

describe("cert living seed geometries", () => {
  it("mux21 seed scores all rows", () => {
    const m = missionById("sf.mux21")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 180, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 240, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 160, y: 300, label: "S" },
      { id: "m", typeId: "C-MUX2", x: 360, y: 196, label: "" },
      { id: "y", typeId: "C-LED", x: 560, y: 204, label: "Y" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 188, y: 194 },
        { x: 300, y: 194 },
        { x: 300, y: 206 },
        { x: 360, y: 206 },
      ]),
      W("w2", [
        { x: 188, y: 254 },
        { x: 300, y: 254 },
        { x: 300, y: 218 },
        { x: 360, y: 218 },
      ]),
      W("w3", [
        { x: 188, y: 314 },
        { x: 300, y: 314 },
        { x: 300, y: 230 },
        { x: 360, y: 230 },
      ]),
      W("w4", [
        { x: 412, y: 218 },
        { x: 560, y: 218 },
      ]),
    ] as never[];
    // fill missing y wire from seed file if present
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("half-add seed scores Sum/Carry", () => {
    const m = missionById("sf.half-add")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
      { id: "x", typeId: "C-XOR", x: 360, y: 188, label: "" },
      { id: "and", typeId: "C-AND", x: 360, y: 288, label: "" },
      { id: "sum", typeId: "C-LED", x: 560, y: 194, label: "Sum" },
      { id: "c", typeId: "C-LED", x: 560, y: 294, label: "Carry" },
    ] as never[];
    // pins: A out 208,214; B 208,314; XOR a 360,200 b 360,216 y 408,208; AND a 360,300 b 360,316 y 408,308
    const wires = [
      W("w1", [
        { x: 208, y: 214 },
        { x: 360, y: 200 },
      ]),
      W("w2", [
        { x: 208, y: 214 },
        { x: 360, y: 300 },
      ]),
      W("w3", [
        { x: 208, y: 314 },
        { x: 360, y: 216 },
      ]),
      W("w4", [
        { x: 208, y: 314 },
        { x: 360, y: 316 },
      ]),
      W("w5", [
        { x: 408, y: 208 },
        { x: 560, y: 208 },
      ]),
      W("w6", [
        { x: 408, y: 308 },
        { x: 560, y: 308 },
      ]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("full-add seed scores Sum/Cout", () => {
    const m = missionById("sf.full-add")!;
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "c", typeId: "C-INPUT", x: 100, y: 300, label: "Cin" },
      { id: "x0", typeId: "C-XOR", x: 280, y: 140, label: "" },
      { id: "x1", typeId: "C-XOR", x: 440, y: 160, label: "" },
      { id: "a0", typeId: "C-AND", x: 280, y: 240, label: "" },
      { id: "a1", typeId: "C-AND", x: 280, y: 320, label: "" },
      { id: "o", typeId: "C-OR", x: 440, y: 280, label: "" },
      { id: "sum", typeId: "C-LED", x: 600, y: 166, label: "Sum" },
      { id: "cout", typeId: "C-LED", x: 600, y: 286, label: "Cout" },
    ] as never[];
    const wires = [
      W("w1", [
        { x: 128, y: 154 },
        { x: 280, y: 152 },
      ]),
      W("w2", [
        { x: 128, y: 234 },
        { x: 280, y: 168 },
      ]),
      W("w3", [
        { x: 128, y: 154 },
        { x: 280, y: 252 },
      ]),
      W("w4", [
        { x: 128, y: 234 },
        { x: 280, y: 268 },
      ]),
      W("w5", [
        { x: 328, y: 160 },
        { x: 440, y: 172 },
      ]),
      W("w6", [
        { x: 128, y: 314 },
        { x: 440, y: 188 },
      ]),
      W("w7", [
        { x: 328, y: 160 },
        { x: 280, y: 332 },
      ]),
      W("w8", [
        { x: 128, y: 314 },
        { x: 280, y: 348 },
      ]),
      W("w9", [
        { x: 488, y: 180 },
        { x: 600, y: 180 },
      ]),
      W("w10", [
        { x: 328, y: 260 },
        { x: 440, y: 292 },
      ]),
      W("w11", [
        { x: 328, y: 340 },
        { x: 440, y: 308 },
      ]),
      W("w12", [
        { x: 488, y: 300 },
        { x: 600, y: 300 },
      ]),
    ] as never[];
    const r = checkMission(m, comps, wires);
    expect(r.ok, r.message).toBe(true);
  });

  it("cert order mux then half-add", () => {
    expect(nextCertificationId(["sf.blink", "sf.and"])).toBe("sf.mux21");
    expect(nextCertificationId(["sf.blink", "sf.and", "sf.mux21"])).toBe("sf.half-add");
    expect(missionById("sf.full-add")!.seed).toBe("full-add");
  });
});
