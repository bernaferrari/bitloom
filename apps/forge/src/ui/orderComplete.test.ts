import { describe, expect, it } from "vitest";
import { starsFor } from "./OrderComplete";

describe("order stars", () => {
  const par = { gates: 4, critical: 3 };
  it("rewards beating, matching and missing par", () => {
    expect(starsFor({ gatesPerLane: 3, critical: 2, par })).toBe(3);
    expect(starsFor({ gatesPerLane: 4, critical: 3, par })).toBe(2);
    expect(starsFor({ gatesPerLane: 9, critical: 5, par })).toBe(1);
  });
  it("trades area for speed: fewer gates can beat a deeper par", () => {
    expect(starsFor({ gatesPerLane: 2, critical: 5, par })).toBe(3);
  });
});
