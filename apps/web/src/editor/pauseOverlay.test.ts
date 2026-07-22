
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("Steam pause overlay", () => {
  it("exposes resume CTA and Esc pause affordance", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const src = readFileSync(join(here, "CircuitStudioApp.tsx"), "utf8");
    expect(src).toMatch(/data-pause-overlay/);
    expect(src).toMatch(/Resume|pause\.resume/);
    expect(src).toMatch(/Studio paused|pause\.title/);
    expect(src).toMatch(/setPausedStudio\(true\)/);
    expect(src).toMatch(/setPausedStudio\(false\)/);
    expect(src).toMatch(/addEventListener\("keydown", onWinEsc, true\)/);
  });
});
