import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach shell stranger chrome", () => {
  it("keeps first-hour dock quiet for blink", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(labCoachDockAllowed("sf.and", 1)).toBe(false);
  });

  it("surfaces header, domains All, tabs, more, apply seed", () => {
    expect(dock).toMatch(/data-lab-coach-header/);
    expect(dock).toMatch(/data-lab-coach-title/);
    expect(dock).toMatch(/data-lab-coach-hint/);
    expect(dock).toMatch(/data-lab-coach-domain-all/);
    expect(dock).toMatch(/data-lab-coach-tabs/);
    expect(dock).toMatch(/data-lab-coach-more/);
    expect(dock).toMatch(/coach\.dockHint|Live faces/);
  });
});
