import { describe, expect, it } from "vitest";
import { resolveVisibleRailTab } from "./studioDesignRailPolicy";

describe("StudioDesignRailSurface tab gating", () => {
  it("clamps an active tab removed by experience policy", () => {
    const tabs = [{ id: "props" as const }, { id: "code" as const }, { id: "share" as const }];
    expect(resolveVisibleRailTab("code", tabs, ["code", "share"])).toBe("props");
    expect(resolveVisibleRailTab("props", tabs, ["code", "share"])).toBe("props");
  });
});
