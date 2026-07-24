
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const host = readFileSync(join(here, "../editor/MissionRailHost.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("free-play rail does not skip First light", () => {
  it("browse AND only after blink complete; hint otherwise", () => {
    for (const src of [host, app]) {
      expect(src).toMatch(/data-free-play-start-cert/);
      expect(src).toMatch(/data-free-play-hint/);
      expect(src).toMatch(/data-free-play-browse/);
      expect(src).toMatch(/Continue · Both must agree|rail\.continueBothAgree/);
      expect(src).not.toMatch(/Browse next capsule/);
    }
    expect(app).toMatch(/completedMissions\(\)\.includes\("sf\.blink"\)/);
    expect(host).toMatch(/loadMissionProgress\(\)\.completed\.includes\("sf\.blink"\)/);
    expect(host).toMatch(/coachToastCopy\("Spine cleared — sandbox open[^"]*"/);
    expect(host).toMatch(/coachToastCopy\("Blank canvas[^"]*"/);
    expect(host).not.toMatch(/\? "Spine cleared — sandbox open[^"]*"/);
    expect(host).not.toMatch(/>\s*Sandbox is open(?: on Living Device)?\. First light/);
  });
});
