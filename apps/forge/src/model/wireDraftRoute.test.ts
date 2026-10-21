import { describe, expect, it } from "vitest";
import type { Vec } from "./types";
import { wireDraftPoints } from "./wireDraftRoute";

describe("wire draft electrical direction", () => {
  it.each<Vec>([{ x: -1, y: 0 }, { x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }])(
    "keeps a reverse drag pointed into its held input with normal %j",
    (dir) => {
      const input = { pos: { x: 12, y: 10 }, dir, spec: { dir: "in" as const } };
      const cursor = { x: input.pos.x + dir.x * 8, y: input.pos.y + dir.y * 8 };
      const points = wireDraftPoints(input, cursor);
      expect(points[0]).toEqual(cursor);
      expect(points.at(-1)).toEqual(input.pos);
      const output = { pos: cursor, dir: { x: -dir.x, y: -dir.y }, spec: { dir: "out" as const } };
      // Acquiring the output at the cursor must not reverse the preview's path or flow.
      expect(wireDraftPoints(input, cursor, output)).toEqual(points);
    },
  );
  it("keeps forward drag ordered from its held output to the cursor", () => {
    const output = { pos: { x: 0, y: 0 }, dir: { x: 1, y: 0 }, spec: { dir: "out" as const } };
    const cursor = { x: 12, y: 8 };
    const points = wireDraftPoints(output, cursor);
    expect(points[0]).toEqual(output.pos);
    expect(points.at(-1)).toEqual(cursor);
  });
});
