import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("next mission kept status i18n", () => {
  it("localizes next mission title in status.nextMissionKept", () => {
    expect(app).toMatch(/status\.nextMissionKept/);
    expect(app).toMatch(/missionCopy\(\s*next\.id|capsuleTitle\(\s*next\.id/);
    expect(app).not.toMatch(/status\.nextMissionKept"[^\n]{0,60}next\.title\)/);
  });
});
