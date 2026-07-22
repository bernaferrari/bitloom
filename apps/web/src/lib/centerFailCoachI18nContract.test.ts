import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("center fail coach i18n", () => {
  it("falls back through coachFirstFail → missionCheckMessageCopy → generic", () => {
    expect(app).toMatch(/data-fail-coach/);
    expect(app).toMatch(
      /coachFirstFail\(missionCheck\(\)!, activeMission\(\), localeId\(\)\)\s*\|\|\s*missionCheckMessageCopy\(missionCheck\(\)!\.message, localeId\(\)\)/,
    );
    expect(app).toMatch(/coach\.genericFail/);
  });
});
