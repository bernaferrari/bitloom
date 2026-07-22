import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../index.css"), "utf8");
const stranger = readFileSync(join(here, "../../../../apps/desktop/steam/STRANGER_PANEL.md"), "utf8");

describe("Settings Support FAQ order + chevron + stranger note", () => {
  it("places Support above softlock, adds open chevron, documents collapsed FAQ", () => {
    const support = app.indexOf("data-settings-support");
    const softlock = app.indexOf("data-settings-softlock");
    expect(support).toBeGreaterThan(0);
    expect(softlock).toBeGreaterThan(0);
    expect(support).toBeLessThan(softlock);
    expect(app).toMatch(/<details[^>]*data-settings-support/);
    expect(css).toMatch(/data-home-support[\s\S]*::after|::after[\s\S]*data-home-support/);
    expect(css).toMatch(/rotate\(90deg\)/);
    expect(stranger).toMatch(/Show answers|Mostrar respostas|collapsed/i);
  });
});
