import { describe, expect, it } from "vitest";
import { createEmptyProject } from "./create";
import { exportProjectFolder } from "./gitExport";

describe("exportProjectFolder", () => {
  it("emits stable paths and sorted files", () => {
    const p = createEmptyProject({
      name: "Git Demo",
      now: () => new Date("2026-07-14T00:00:00.000Z"),
      random: () => 0,
    });
    const files = exportProjectFolder(p);
    const paths = files.map((f) => f.path);
    expect(paths).toEqual([...paths].sort((a, b) => a.localeCompare(b)));
    expect(paths).toContain("README.md");
    expect(paths).toContain("circuit-project.json");
    expect(paths.some((x) => x.startsWith("circuits/"))).toBe(true);
    const root = files.find((f) => f.path === "circuit-project.json")!;
    expect(root.content).toContain('"name": "Git Demo"');
    expect(exportProjectFolder(p)).toEqual(files);
  });
});
