import { describe, expect, it } from "vitest";
import { demandProfile } from "./demandDial";
import {
  gridEdgeForDemand,
  isLitValue,
  sampleLivingDevice,
  socketsForDemand,
  sortEmitters,
} from "./livingDevice";

describe("livingDevice", () => {
  it("maps board emitters onto the demand grid and scores fabric pressure", () => {
    const d1 = demandProfile(1);
    expect(socketsForDemand(d1)).toBe(8);
    expect(gridEdgeForDemand(d1)).toBe(8);

    const emitters = Array.from({ length: 8 }, (_, i) => ({
      id: `led${i}`,
      typeId: "C-LED",
      x: i * 10,
      y: 0,
      nodeKey: `led${i}.a`,
    }));
    const values = Object.fromEntries(emitters.map((e, i) => [e.nodeKey!, i % 2 === 0 ? "1" : "0"]));
    const snap = sampleLivingDevice({
      profile: d1,
      emitters,
      values,
      cps: 30,
      simRunning: true,
    });
    expect(snap.grid).toBe(8);
    expect(snap.emitterCount).toBe(8);
    expect(snap.coverageMet).toBe(true);
    expect(snap.litCount).toBe(4);
    expect(snap.cells.length).toBe(64);
    expect(snap.cells.filter((c) => c.emitterId).length).toBe(8);
    expect(snap.flowing).toBe(true);

    const starved = sampleLivingDevice({
      profile: d1,
      emitters: emitters.slice(0, 2),
      values,
      cps: 30,
      simRunning: true,
    });
    expect(starved.coverageMet).toBe(false);
    expect(starved.flowing).toBe(false);

    expect(isLitValue("1")).toBe(true);
    expect(isLitValue("0")).toBe(false);
    expect(sortEmitters([
      { id: "b", typeId: "C-LED", x: 0, y: 20 },
      { id: "a", typeId: "C-LED", x: 0, y: 10 },
    ]).map((e) => e.id)).toEqual(["a", "b"]);
  });
});
