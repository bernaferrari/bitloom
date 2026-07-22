import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home architecture paths locked pre-cert", () => {
  it("hides path grid until certification complete", () => {
    expect(home).toMatch(/data-paths-locked/);
    expect(home).toMatch(/data-paths-locked-start/);
    expect(home).toMatch(/data-path-pick/);
    expect(home).toMatch(/certificationProgress\(mergedHomeCompleted\(\)\)/);
    expect(home).toMatch(/home\.startCert|Start certification first/);
    expect(home).toMatch(/data-scale-ladder-teaser/);
    expect(home).toMatch(/data-scale-ladder/);
    expect(home).toMatch(/data-home-assess/);
    expect(home).toMatch(/data-home-practice-quiz/);
    expect(home).toMatch(/data-home-syllabus-teaser/);
    expect(home).toMatch(/data-home-syllabus/);
    // path grid only inside Show when complete
    expect(home).toMatch(/Show[\s\S]*certificationComplete[\s\S]*cs-home-path-grid/);
  });
});
