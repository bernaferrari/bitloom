import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach locale completeness", () => {
  it("every *Coach.ts is locale-aware and dock passes localeId into builders", () => {
    const files = readdirSync(here).filter((n) => n.endsWith("Coach.ts"));
    expect(files.length).toBeGreaterThan(30);
    const missing: string[] = [];
    for (const name of files) {
      const src = readFileSync(join(here, name), "utf8");
      const ok =
        src.includes('from "./i18n"') ||
        src.includes("LocaleId") ||
        src.includes("locale?:") ||
        src.includes("locale: LocaleId");
      if (!ok) missing.push(name);
    }
    expect(missing, missing.join(", ")).toEqual([]);
    // Dock must thread locale into snapshot builders (not only face-wrap)
    expect(dock).toMatch(/localeId\(\)/);
    expect(dock.match(/localeId\(\)/g)!.length).toBeGreaterThan(40);
    expect(dock).toMatch(/localizeCoachFace\(/);
  });
});
