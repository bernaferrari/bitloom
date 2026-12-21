import { describe, expect, it } from "vitest";
import { busAppearance, busValueText, ribbonVisible, schematicWireWidth } from "./busAppearance";
import { conductorWidth, conductorSegmentFrame } from "../view3d/conductor3d";
import { TERMINAL_MAX_CABLE_WIDTH } from "../view3d/terminal3d";

describe("bus capacity appearance", () => {
  it("distinguishes a bit, small bundles, bytes, words and wide words in four clear cable tiers", () => {
    const widths = [1, 3, 8, 16, 32];
    const styles = widths.map(busAppearance);
    expect(styles.map(style => style.label)).toEqual(["1", "3", "8", "16", "32"]);
    expect(styles.map(style => style.cable)).toEqual([0, 1, 2, 3, 4]);
    for (let i = 1; i < styles.length; i++) expect(styles[i]!.stroke).toBeGreaterThan(styles[i - 1]!.stroke);
    expect(busAppearance(2).stroke).toBe(busAppearance(4).stroke);
    expect(busAppearance(4096).stroke).toBe(busAppearance(64).stroke);
    // A cable never fills a whole routing lane, so neighbouring buses stay separate.
    expect(busAppearance(4096).stroke).toBeLessThan(10);
  });
  it("splits only small cables into strands, and only when each strand is legible on screen", () => {
    expect(ribbonVisible(1, 6)).toBe(false);
    expect(ribbonVisible(16, 6)).toBe(false);
    expect(ribbonVisible(2, 1.2)).toBe(true);
    expect(ribbonVisible(8, 1)).toBe(false);
    expect(ribbonVisible(8, 4)).toBe(true);
  });
  it("caps solid cables to four screen pixels and preserves the width of expanded ribbons", () => {
    for (const zoom of [0.7, 1, 1.65, 2.35, 4]) {
      for (let bits = 2; bits <= 32; bits++) {
        const width = schematicWireWidth(bits, zoom);
        if (ribbonVisible(bits, zoom)) expect(width).toBe(busAppearance(bits).stroke);
        else expect(width * zoom).toBeLessThanOrEqual(4);
      }
    }
  });
  it("shows a bus value compactly in decimal and hex", () => {
    expect(busValueText(200, 0, 8)).toBe("200 · 0xC8");
    expect(busValueText(5, 0, 3)).toBe("5 · 101");
    expect(busValueText(0, 255, 8)).toBe("X");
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
