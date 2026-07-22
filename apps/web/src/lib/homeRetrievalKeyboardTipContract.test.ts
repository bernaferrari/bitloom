import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("home retrieval + keyboard tip", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches exam/delayed retrieval and once keyboard tip", () => {
    expect(home).toMatch(/data-home-exam/);
    expect(home).toMatch(/data-home-exam-tip/);
    expect(home).toMatch(/home\.examTip/);
    expect(home).toMatch(/data-home-delayed/);
    expect(home).toMatch(/data-home-delayed-tip/);
    expect(home).toMatch(/home\.delayedTip/);
    expect(app).toMatch(/data-keyboard-tip/);
    expect(app).toMatch(/data-keyboard-tip-once/);
    expect(app).toMatch(/data-keyboard-tip-blurb/);
    expect(app).toMatch(/circuit-studio\.keyTip/);
    expect(app).toMatch(/chrome\.keyboardTipBlurb/);
  });
});
