import { describe, expect, it } from "vitest";
import {
  livingBottleneckCopyKey,
  livingCellClass,
  livingCellTitle,
  livingDemandStatusKey,
  livingFlag,
  livingTierCopyKey,
} from "./livingDevicePanelModel";

describe("living device panel leftover", () => {
  it("maps demand status, tier, and bottleneck keys", () => {
    expect(livingDemandStatusKey(true)).toBe("living.demandMet");
    expect(livingDemandStatusKey(false)).toBe("living.demandStarved");
    expect(livingTierCopyKey("matrix")).toBe("living.tier.matrix");
    expect(livingTierCopyKey("computer")).toBe("living.tier.computer");
    expect(livingBottleneckCopyKey("chips")).toBe("living.bottleneckChips");
    expect(livingBottleneckCopyKey("depth")).toBe("living.bottleneckDepth");
    expect(livingBottleneckCopyKey("throughput")).toBe("living.bottleneckThroughput");
    expect(livingBottleneckCopyKey("emitters")).toBe("living.bottleneckEmitters");
    expect(livingBottleneckCopyKey("none")).toBeNull();
  });

  it("builds cell class, title, and attribute flags", () => {
    expect(livingCellClass({ lit: true, emitterId: "led-1" })).toBe("cs-living-cell is-lit");
    expect(livingCellClass({ lit: false })).toBe("cs-living-cell is-empty");
    expect(livingCellTitle({ lit: true, emitterId: "led-1" }, "on", "off", "empty")).toBe(
      "led-1: on",
    );
    expect(livingCellTitle({ lit: false }, "on", "off", "empty")).toBe("empty");
    expect(livingFlag(true)).toBe("1");
    expect(livingFlag(false)).toBe("0");
  });
});
