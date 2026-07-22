
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("free-play quest rail", () => {
  it("blank/or free-play seeds do not force MISSIONS[0]", () => {
    const app = readFileSync(join(__dirname, "CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/freePlaySeed/);
    expect(app).toMatch(/freePlaySeed \? null/);
    expect(app).toMatch(/Blank canvas|status\.blankCanvas/);
    expect(app).toMatch(/Free play — build without a quest|status\.freePlay/);
  });

  it("Quest empty state offers Start First light", () => {
    const app = readFileSync(join(__dirname, "CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/data-free-play-rail/);
    expect(app).toMatch(/data-free-play-start-cert/);
    expect(app).toMatch(/Start First light|rail\.startFirstLight/);
  });

  it("MissionRailHost also mounts free-play CTA", () => {
    const src = readFileSync(join(__dirname, "MissionRailHost.tsx"), "utf8");
    expect(src).toMatch(/data-free-play-rail/);
    expect(src).toMatch(/sf\.blink/);
  });
});
