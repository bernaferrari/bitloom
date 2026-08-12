import { describe, expect, it } from "vitest";
import { renderDetailForZoom, renderLabelsAt, renderPinNamesAt } from "./lod";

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
});
