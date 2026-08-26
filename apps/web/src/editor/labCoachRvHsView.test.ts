import { describe, expect, it } from "vitest";
import {
  labCoachHsBit,
  labCoachHsPhaseTitle,
  labCoachRvLaneOn,
  labCoachRvMode,
  labCoachRvNibble,
} from "./labCoachRvHsView";

describe("lab coach rv/hs view", () => {
  it("labels RV mode/lanes and HS pins", () => {
    expect(labCoachRvMode(true)).toBe("lanes");
    expect(labCoachRvMode(false)).toBe("funct");
    expect(labCoachRvLaneOn(0, 0)).toBe(true);
    expect(labCoachRvLaneOn(1, 0)).toBe(false);
    expect(labCoachRvNibble(17)).toBe(1);
    expect(labCoachHsBit(true)).toBe(1);
    expect(labCoachHsBit(false)).toBe(0);
    expect(labCoachHsPhaseTitle("stall")).toBe("Handshake · STALL");
  });
});
