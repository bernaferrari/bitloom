import { describe, expect, it } from "vitest";
import { GATE_HUE } from "../render/PartBody";
import { MACHINE_FINISH, gateInk } from "./tokens3d";

/** Test the engraving palette before scene lighting, which is verified in the rendered view. */
function luminance(hex: string) {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return channels[0]! * .2126 + channels[1]! * .7152 + channels[2]! * .0722;
}
function contrast(a: string, b: string) {
  const values = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (values[1]! + .05) / (values[0]! + .05);
}

describe("physical machine engraving", () => {
  it("keeps the small port names readable on ceramic and gives primary names stronger hierarchy", () => {
    expect(contrast(MACHINE_FINISH.secondary, MACHINE_FINISH.ceramic)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(MACHINE_FINISH.ink, MACHINE_FINISH.ceramic)).toBeGreaterThanOrEqual(7);
    expect(contrast(MACHINE_FINISH.ink, MACHINE_FINISH.ceramic)).toBeGreaterThan(contrast(MACHINE_FINISH.secondary, MACHINE_FINISH.ceramic));
  });

  it("retains readable gate names in every family and output state", () => {
    for (const hue of Object.values(GATE_HUE))
      for (const on of [false, true])
        expect(contrast(gateInk(hue, on), MACHINE_FINISH.ceramic)).toBeGreaterThanOrEqual(4.5);
  });
});
