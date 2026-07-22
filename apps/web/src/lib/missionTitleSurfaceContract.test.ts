import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/MissionDock.tsx"), "utf8");

describe("mission title surfaces use missionCopy", () => {
  it("place-starter and dock titles localize via missionCopy", () => {
    expect(app).toMatch(/coach\.placeStarter/);
    expect(app).toMatch(/missionCopy\(activeMission/);
    expect(app).not.toMatch(/activeMission\(\)\?\.title \?\? "mission"/);
    expect(dock).toMatch(/missionCopy\(mission\.id/);
    expect(dock).not.toMatch(/\{mission\.title\}/);
  });
});
