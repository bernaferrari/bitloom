import { describe, expect, it } from "vitest";
import { beatsPar, starsFor } from "./OrderComplete";

describe("order stars", () => {
  const par = { gates: 4, critical: 3 };
  it("matching par is perfect; close to par is two stars; anything that works is one", () => {
    expect(starsFor({ gatesPerLane: 3, critical: 2, par })).toBe(3);
    expect(starsFor({ gatesPerLane: 4, critical: 3, par })).toBe(3);
    expect(starsFor({ gatesPerLane: 5, critical: 3, par })).toBe(2);
    expect(starsFor({ gatesPerLane: 9, critical: 5, par })).toBe(1);
    expect(beatsPar({ gatesPerLane: 3, critical: 2, par })).toBe(true);
    expect(beatsPar({ gatesPerLane: 4, critical: 3, par })).toBe(false);
  });
  it("a perfect zero-gate design (a plain wire) gets three stars", () => {
    expect(starsFor({ gatesPerLane: 0, critical: 0, par: { gates: 0, critical: 0 } })).toBe(3);
  });
  it("trades area for speed: fewer gates can beat a deeper par", () => {
    expect(starsFor({ gatesPerLane: 2, critical: 5, par })).toBe(3);
  });
});
