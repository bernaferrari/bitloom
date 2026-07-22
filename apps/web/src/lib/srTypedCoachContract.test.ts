import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildJkSnap, buildSrSnap } from "./srCoach";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("SR/JK typed coach UI", () => {
  it("API still teaches illegal and toggle", () => {
    expect(buildSrSnap({ s: 1, r: 1, q: 0 }).mode).toBe("illegal");
    expect(buildJkSnap({ j: 1, k: 1, q: 0 }).action).toBe("toggle");
  });

  it("dock uses split snaps without as-any on SR face", () => {
    expect(dock).toMatch(/srLatchSnap/);
    expect(dock).toMatch(/jkSnap/);
    expect(dock).toMatch(/data-sr-nor/);
    expect(dock).toMatch(/data-jk-toggle/);
    expect(dock).toMatch(/data-sr-blurb/);
    expect(dock).toMatch(/data-jk-blurb/);
    // no cast soup on SR panel
    const start = dock.indexOf('labCoachTab() === "sr"');
    const end = dock.indexOf('labCoachTab() === "seq"');
    const block = dock.slice(start, end > start ? end : start + 8000);
    expect(block).not.toMatch(/as any/);
  });
});
