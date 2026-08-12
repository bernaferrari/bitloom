import { describe, expect, it } from "vitest";
import { buildDesignRailTabs, clampDesignRailTab } from "./designRailModel";

describe("design rail model", () => {
  it("keeps the product tab order and localized labels", () => {
    expect(buildDesignRailTabs("en", true).map((tab) => tab.id)).toEqual([
      "mission",
      "props",
      "code",
      "debug",
      "arch",
      "research",
      "share",
    ]);
    expect(buildDesignRailTabs("pt-BR", true).map((tab) => tab.label)).toContain("Missão");
  });

  it("hides Why without assist capability and clamps stale selection", () => {
    expect(buildDesignRailTabs("en", false).map((tab) => tab.id)).not.toContain("debug");
    expect(clampDesignRailTab("debug", false)).toBe("mission");
    expect(clampDesignRailTab("debug", true)).toBe("debug");
    expect(clampDesignRailTab("props", false)).toBe("props");
  });
});
