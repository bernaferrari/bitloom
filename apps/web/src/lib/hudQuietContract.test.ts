import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("HUD quiet / anti-double-chrome", () => {
  it("gates app seq coach when lab dock owns face", () => {
    expect(app).toMatch(/labDockOpenChrome/);
    expect(app).toMatch(/seqCoachSnap\(\) && !labDockOpenChrome\(\)/);
  });

  it("defers foundry floor nav until mid-spine", () => {
    expect(app).toMatch(/completedCountChrome\(\) >= 5/);
    expect(app).toMatch(/data-foundry-floor-nav/);
  });

  it("status bar only when focus-worthy", () => {
    expect(app).toMatch(/shouldShowStatusInFocus\(status\(\)\)/);
    expect(app).toMatch(/data-status-bar/);
  });
});
