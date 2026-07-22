
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARCHITECTURE_PATHS, PATH_DIFFICULTIES } from "./campaignPaths";
import { pathCopy, difficultyCopy, pathCopyCoverageIds, difficultyCopyCoverageIds } from "./pathCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const pp = readFileSync(join(here, "../editor/PathPicker.tsx"), "utf8");

describe("path + syllabus i18n", () => {
  it("covers architecture paths/difficulties and wires UI", () => {
    const paths = new Set(pathCopyCoverageIds());
    for (const p of ARCHITECTURE_PATHS) {
      expect(paths.has(p.id), p.id).toBe(true);
      expect(pathCopy(p.id, "pt-BR", p).blurb.length).toBeGreaterThan(10);
    }
    const diffs = new Set(difficultyCopyCoverageIds());
    for (const d of PATH_DIFFICULTIES) {
      expect(diffs.has(d.id), d.id).toBe(true);
      expect(difficultyCopy(d.id, "pt-BR", d).title.length).toBeGreaterThan(2);
    }
    expect(app).toMatch(/syllabus\.pace/);
    expect(app).toMatch(/syllabus\.certLine/);
    expect(app).toMatch(/pathCopy\(/);
    expect(pp).toMatch(/path\.staticTip|path\.shapez/);
    expect(pp).toMatch(/pathCopy\(/);
    expect(pp).toMatch(/difficultyCopy\(/);
    expect(t("path.chooseToast", "pt-BR")).toMatch(/path|arquitetura/i);
  });
});
