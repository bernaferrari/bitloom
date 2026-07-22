
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appShell = readFileSync(join(here, "../App.tsx"), "utf8");
const studio = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../index.css"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("Steam a11y + mute + offline stranger surfaces", () => {
  it("skip link, reduced motion, mute chrome, offline hooks", () => {
    expect(appShell).toMatch(/data-skip-link/);
    expect(appShell).toMatch(/href="#main"/);
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(studio).toMatch(/data-mute/);
    expect(studio).toMatch(/data-settings-mute/);
    expect(studio).toMatch(/data-studio-pause/);
    expect(home).toMatch(/data-offline/);
    expect(studio).toMatch(/circuit-studio\.mute/);
  });
});
