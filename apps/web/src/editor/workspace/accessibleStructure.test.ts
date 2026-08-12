import { describe, expect, it } from "vitest";
import type { YComponent } from "@signal-foundry/collab";
import { buildAccessibleCircuitStructure } from "./accessibleStructure";

const component = (id: string, typeId: string): YComponent => ({
  id: id as YComponent["id"],
  typeId,
  x: 0,
  y: 0,
  rotation: 0,
  label: id,
});

describe("accessible circuit structure", () => {
  it("projects stable nodes, geometry pin counts, selection, and wire count", () => {
    const result = buildAccessibleCircuitStructure(
      [component("a", "C-INPUT"), component("not", "C-NOT")],
      {},
      ["not"],
      2,
      (entry) => entry.label,
    );
    expect(result).toEqual({
      nodes: [
        { id: "a", label: "a", typeId: "C-INPUT", pinCount: 1, selected: false },
        { id: "not", label: "not", typeId: "C-NOT", pinCount: 2, selected: true },
      ],
      wireCount: 2,
      totalNodeCount: 2,
      truncated: false,
    });
  });

  it("clamps malformed negative wire counts instead of exposing invalid state", () => {
    expect(buildAccessibleCircuitStructure([], {}, [], -1, () => "").wireCount).toBe(0);
  });

  it("reuses geometry for repeated catalog parts", () => {
    const components = Array.from({ length: 100 }, (_, index) => component(String(index), "C-NOT"));
    const result = buildAccessibleCircuitStructure(components, {}, [], 0, (entry) => entry.id);
    expect(result.nodes.every((node) => node.pinCount === 2)).toBe(true);
  });

  it("caps the hidden canvas tree while retaining selected large-document nodes", () => {
    const components = Array.from({ length: 300 }, (_, index) => component(String(index), "C-NOT"));
    const result = buildAccessibleCircuitStructure(components, {}, ["299"], 0, (entry) => entry.id);
    expect(result.nodes.length).toBe(257);
    expect(result.nodes.some((node) => node.id === "299" && node.selected)).toBe(true);
    expect(result.totalNodeCount).toBe(300);
    expect(result.truncated).toBe(true);
  });
});
