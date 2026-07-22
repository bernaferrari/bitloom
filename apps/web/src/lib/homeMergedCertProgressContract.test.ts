import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home merged cert progress", () => {
  it("uses mergedHomeCompleted for certification progress gates", () => {
    expect(home).toMatch(/function mergedHomeCompleted/);
    expect(home).toMatch(/certificationProgress\(mergedHomeCompleted\(\)\)/);
    expect(home).not.toMatch(/certificationProgress\(loadCampaign\(\)\.completed\)/);
    expect(home).toMatch(/weeklySyllabusPlan\(mergedHomeCompleted\(\),\s*localeId\(\)\)/);
  });
});
