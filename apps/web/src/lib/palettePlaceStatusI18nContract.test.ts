import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("palette place status i18n", () => {
  it("uses componentCopy for place/arm status names", () => {
    expect(app).toMatch(
      /status\.place", localeId\(\)\)\.replace\("\{name\}", componentCopy\(item\.typeId, localeId\(\), item\)\.name/,
    );
    expect(app).not.toMatch(
      /status\.place", localeId\(\)\)\.replace\("\{name\}", item\.name\)/,
    );
    expect(app).toMatch(/const placedName =\s*\n\s*componentCopy\(/);
    expect(app).not.toMatch(/const placedName = def\?\.name \?\? placedNow;/);
    expect(app).toMatch(/componentCopy\(nextPart, localeId\(\)/);
  });
});
