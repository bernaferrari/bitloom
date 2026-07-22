
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/MissionDock.tsx"), "utf8");
const host = readFileSync(join(here, "../editor/MissionRailHost.tsx"), "utf8");

describe("post-clear single Next owner", () => {
  it("dock defers Next/Review while center cleared toast is up", () => {
    expect(app).toMatch(/celebrateActive=\{!!clearedToast\(\)\}/);
    expect(host).toMatch(/celebrateActive=\{props\.celebrateActive\}/);
    expect(dock).toMatch(/celebrateActive\?:/);
    expect(dock).toMatch(/data-dock-clear-defer/);
    expect(dock).toMatch(/!props\.celebrateActive/);
    expect(app).toMatch(/data-mission-cleared-toast/);
    expect(app).toMatch(/data-next-mission/);
  });
});
