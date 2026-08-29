import { describe, expect, it } from "vitest";
import type { RenderComponent, Scene } from "./types";
import { SceneSpatialIndex, viewportWorldBounds } from "./spatialIndex";

function component(id: string, x: number, y: number): RenderComponent {
  return { id, typeId: "C-BUF", x, y, width: 48, height: 32, label: id };
}

function scene(components: RenderComponent[]): Scene {
  return { components, wires: [], gridSize: 20 };
}

describe("SceneSpatialIndex", () => {
  it("returns only viewport candidates while preserving scene draw order", () => {
    const items = [
      component("first", 500, 20),
      component("second", 20, 20),
      component("third", 80, 20),
    ];
    const visible = new SceneSpatialIndex(scene(items), 64).query({
      x: 0,
      y: 0,
      width: 160,
      height: 100,
    });
    expect(visible.components.map(({ id }) => id)).toEqual(["second", "third"]);
  });

  it("conservatively includes rotated components, crossing wires, and large groups", () => {
    const input: Scene = {
      components: [{ ...component("rotated", 190, 20), width: 20, height: 120, rotation: 90 }],
      wires: [
        {
          id: "crossing",
          points: [
            { x: -200, y: 50 },
            { x: 200, y: 50 },
          ],
        },
      ],
      groups: [{ id: "large", x: -10_000, y: -10_000, w: 20_000, h: 20_000 }],
      gridSize: 20,
    };
    const visible = new SceneSpatialIndex(input, 64).query({ x: 0, y: 0, width: 160, height: 100 });
    expect(visible.components.map(({ id }) => id)).toEqual(["rotated"]);
    expect(visible.wires.map(({ id }) => id)).toEqual(["crossing"]);
    expect(visible.groups.map(({ id }) => id)).toEqual(["large"]);
  });

  it("keeps a 10k document query bounded to the visible working set", () => {
    const components = Array.from({ length: 10_000 }, (_, index) =>
      component(`c${index}`, (index % 100) * 120, Math.floor(index / 100) * 80),
    );
    const visible = new SceneSpatialIndex(scene(components)).query(
      viewportWorldBounds({ x: 4_000, y: 3_000, zoom: 1 }, 1_440, 900),
    );
    expect(visible.components.length).toBeGreaterThan(100);
    expect(visible.components.length).toBeLessThanOrEqual(250);
  });

  it("converts screen overscan to world space at the active zoom", () => {
    expect(viewportWorldBounds({ x: 10, y: 20, zoom: 2 }, 200, 100, 20)).toEqual({
      x: 0,
      y: 10,
      width: 120,
      height: 70,
    });
  });
});
