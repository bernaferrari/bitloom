
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const host = readFileSync(join(here, "../editor/MissionRailHost.tsx"), "utf8");

describe("post-spine free build", () => {
  it("spine CTA enters free play and graduate rail offers electives", () => {
    expect(app).toMatch(/data-spine-complete/);
    expect(app).toMatch(/setActiveMission\(null\)/);
    expect(app).toMatch(/data-free-play-elective/);
    expect(app).toMatch(/Spine cleared — sandbox open/);
    expect(app).toMatch(/data-free-play-arch/);
    expect(app).toMatch(/cs:freePlay/);
    expect(app).toMatch(/activeId: ""/);
    expect(host).toMatch(/data-free-play-elective/);
    expect(host).toMatch(/teachingSpineComplete/);
  });
});
