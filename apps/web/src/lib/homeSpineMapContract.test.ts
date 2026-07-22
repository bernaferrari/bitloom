
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home spine map + blank free play", () => {
  it("shows six-stage spine map and blank opens free play", () => {
    expect(home).toMatch(/data-home-spine-map/);
    expect(home).toMatch(/CURRICULUM_STAGES/);
    expect(home).toMatch(/data-spine-stage/);
    expect(home).toMatch(/cs:freePlay/);
    expect(home).toMatch(/seed === "blank"/);
  });

  it("spine stage titles use stageCopy", () => {
    const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
    expect(home).toMatch(/stageCopy\(st\.id, localeId\(\)/);
    expect(home).not.toMatch(/data-spine-stage[\s\S]{0,200}\{st\.title\}/);
  });
});
