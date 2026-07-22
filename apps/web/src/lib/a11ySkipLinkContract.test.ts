
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../App.tsx"), "utf8");
const cssSrc = readFileSync(join(here, "../index.css"), "utf8");

describe("keyboard / Deck skip-link", () => {
  it("App exposes skip to #main and reduced-motion is global", () => {
    expect(appSrc).toMatch(/data-skip-link/);
    expect(appSrc).toMatch(/href="#main"/);
    expect(appSrc).toMatch(/id="main"/);
    expect(cssSrc).toMatch(/\.cs-skip-link/);
    expect(cssSrc).toMatch(/prefers-reduced-motion:\s*reduce/);
  });
});
