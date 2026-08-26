import { describe, expect, it } from "vitest";
import {
  layerColor,
  layerDefaultId,
  layerDisplayName,
  layerMetaLine,
  layersActiveLabel,
  layersAddLabel,
  layersGhostLabel,
  layersHeading,
  layersReversed,
} from "./layersPanelModel";

describe("layers panel leftovers", () => {
  it("keeps headings, floor names, colors, and reverse order", () => {
    expect(layersHeading("pt-BR")).toBe("Camadas");
    expect(layersGhostLabel("en", true)).toBe("Ghost others");
    expect(layersAddLabel("en")).toBe("+ Floor");
    expect(layersActiveLabel("pt-BR")).toBe("Ativa");
    expect(layerDisplayName("Floor 2", "Floor {n}")).toBe("Floor 2");
    expect(layerDisplayName("Logic", "Floor {n}")).toBe("Logic");
    expect(layerDefaultId(undefined)).toBe("L0");
    expect(layerColor(false, "#fff")).toBe("transparent");
    expect(layerMetaLine("L1", 2, 3)).toBe("L1 · z=2 · 3 parts");
    expect(layersReversed([1, 2, 3])).toEqual([3, 2, 1]);
  });
});
