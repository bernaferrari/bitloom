import { describe, expect, it } from "vitest";
import {
  MIN_SCREEN_LABEL_PX,
  MIN_SCREEN_PORT_PX,
  MAX_SCREEN_LABEL_PX,
  MAX_SCREEN_PORT_PX,
  labelFontWorldPx,
  portRadiusWorldPx,
  renderDetailForZoom,
  renderLabelsAt,
  renderPinNamesAt,
  screenPxFromWorld,
} from "./lod";

describe("renderer level of detail", () => {
  it("keeps a stable three-level detail contract around zoom thresholds", () => {
    expect(renderDetailForZoom(0.1)).toBe("overview");
    expect(renderDetailForZoom(0.55)).toBe("standard");
    expect(renderDetailForZoom(1.14)).toBe("standard");
    expect(renderDetailForZoom(1.15)).toBe("detail");
    expect(renderDetailForZoom(Number.NaN)).toBe("overview");
  });

  it("reserves labels and pin names for scales where they remain readable", () => {
    expect(renderLabelsAt("overview")).toBe(false);
    expect(renderLabelsAt("standard")).toBe(true);
    expect(renderPinNamesAt("standard")).toBe(false);
    expect(renderPinNamesAt("detail")).toBe(true);
    expect(renderPinNamesAt("detail", false)).toBe(false);
  });

  it("keeps label and port screen size readable instead of shrinking with zoom", () => {
    for (const zoom of [0.15, 0.25, 0.55, 0.8, 1, 1.15, 2, 4]) {
      const labelWorld = labelFontWorldPx(zoom);
      const portWorld = portRadiusWorldPx(zoom, 3.1);
      expect(screenPxFromWorld(labelWorld, zoom), `label @${zoom}`).toBeGreaterThanOrEqual(
        MIN_SCREEN_LABEL_PX - 1e-9,
      );
      expect(screenPxFromWorld(labelWorld, zoom), `label cap @${zoom}`).toBeLessThanOrEqual(
        MAX_SCREEN_LABEL_PX + 1e-9,
      );
      expect(screenPxFromWorld(portWorld, zoom), `port @${zoom}`).toBeGreaterThanOrEqual(
        MIN_SCREEN_PORT_PX - 1e-9,
      );
      expect(screenPxFromWorld(portWorld, zoom), `port cap @${zoom}`).toBeLessThanOrEqual(
        MAX_SCREEN_PORT_PX + 1e-9,
      );
    }
  });

  it("grows world size as zoom drops so screen floors hold", () => {
    expect(labelFontWorldPx(0.25)).toBeGreaterThan(labelFontWorldPx(1));
    expect(portRadiusWorldPx(0.25, 3.1)).toBeGreaterThan(portRadiusWorldPx(1, 3.1));
    expect(labelFontWorldPx(4)).toBeLessThan(labelFontWorldPx(1));
  });
});
