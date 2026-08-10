import { describe, expect, it } from "vitest";
import { resolveSemanticConnection } from "./semanticCommands";

describe("semantic canvas commands", () => {
  it("resolves stable component ordinals and named pins", () => {
    const components = [
      { pins: [{ id: "y", x: 20, y: 10 }] },
      { pins: [{ id: "a", x: 100, y: 10 }] },
    ];
    expect(
      resolveSemanticConnection(
        components,
        {
          from: { componentIndex: 0, pinId: "y" },
          to: { componentIndex: 1, pinId: "a" },
        },
        (component) => component.pins,
      ),
    ).toEqual([
      { x: 20, y: 10 },
      { x: 100, y: 10 },
    ]);
  });

  it("rejects unknown components and pins", () => {
    expect(
      resolveSemanticConnection(
        [{ pins: [] }],
        {
          from: { componentIndex: 0, pinId: "y" },
          to: { componentIndex: 2, pinId: "a" },
        },
        (component) => component.pins,
      ),
    ).toBeNull();
  });
});
