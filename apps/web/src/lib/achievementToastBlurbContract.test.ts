import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("achievement toast blurb i18n", () => {
  it("unlock toast carries localized title+blurb via achievementCopy", () => {
    expect(app).toMatch(/achievementCopy\(/);
    expect(app).toMatch(/setAchToast\(\{ id, title: achFace\.title, blurb: achFace\.blurb \}/);
    expect(app).toMatch(/data-ach-toast-blurb/);
    expect(app).toMatch(/achFace\.blurb/);
  });
});
