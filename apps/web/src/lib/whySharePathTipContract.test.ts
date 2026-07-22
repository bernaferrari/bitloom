import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const share = readFileSync(join(here, "../editor/ShareCard.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("why + blueprint empty + share + path delayed tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches causal why, explain desk, local share, path delay", () => {
    expect(app).toMatch(/data-why-empty/);
    expect(app).toMatch(/data-why-empty-tip/);
    expect(app).toMatch(/why\.emptyTip/);
    expect(app).toMatch(/data-blueprint-empty-tip/);
    expect(app).toMatch(/blueprint\.emptyTip/);
    expect(share).toMatch(/data-share-tip/);
    expect(share).toMatch(/share\.tipGoal/);
    expect(share).toMatch(/share\.tipBlurb/);
    expect(home).toMatch(/data-home-path-delayed/);
    expect(home).toMatch(/data-home-path-delayed-tip/);
    expect(home).toMatch(/home\.pathDelayedTip/);
  });
});
