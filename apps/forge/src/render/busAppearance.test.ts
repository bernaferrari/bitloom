import { describe, expect, it } from "vitest";
import { busAppearance } from "./busAppearance";
import { conductorWidth, conductorSegmentFrame } from "../view3d/conductor3d";
import { TERMINAL_MAX_CABLE_WIDTH } from "../view3d/terminal3d";

describe("bus capacity appearance", () => {
  it("distinguishes a bit, small bundles, bytes and large words without drawing one lane per bit", () => {
    const widths = [1, 3, 8, 16, 32, 64];
    const styles = widths.map(busAppearance);
    expect(styles.map(style => style.label)).toEqual(["1-bit", "3-bit", "8-bit", "16-bit", "32-bit", "64-bit"]);
    for (let i = 1; i < styles.length; i++) expect(styles[i]!.stroke).toBeGreaterThan(styles[i - 1]!.stroke);
    expect(busAppearance(4096).stroke).toBe(busAppearance(64).stroke);
    expect(busAppearance(4096).label).toBe("4096-bit");
  });
  it("preserves distinct physical widths through the actual 3D segment transform and fits terminals", () => {
    const widths = [1, 3, 8, 32, 64].map(bits => conductorWidth(9, .01, bits));
    widths.forEach((width, index) => {
      if (index) expect(width).toBeGreaterThan(widths[index - 1]!);
      const frame = conductorSegmentFrame({ x: 0, y: 0 }, { x: 20, y: 0 }, 0, width, .01);
      expect(frame.elements[10]).toBeCloseTo(width * .01);
      expect(width * .01).toBeLessThanOrEqual(TERMINAL_MAX_CABLE_WIDTH);
    });
  });
});
