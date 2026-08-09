import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("version diff enrich + ghost labels i18n", () => {
  it("builds localized rich version diffs and ghost part labels", () => {
    expect(app).toMatch(/applyVersionUpdate/);
    expect(app).toMatch(/type StudioCircuitDiff/);
    expect(app).toMatch(/const rich:\s*StudioCircuitDiff\s*=\s*\{/);
    expect(app).toMatch(/setVersionDiff\(rich/);
    expect(app).toMatch(/t\("versions\.diffSummary"/);
    expect(app).toMatch(
      /label:\s*\n\s*p\.label \|\|\s*\n\s*componentCopy\(p\.typeId, localeId\(\)/,
    );
    expect(app).toMatch(/componentCopy\(c\.typeId, localeId\(\)/);
    expect(t("versions.diffSummary", "en")).toMatch(/\{added\}/);
    expect(t("versions.diffSummary", "pt-BR")).toMatch(/\{added\}/);
    expect(t("versions.diffSummary", "en")).not.toBe(t("versions.diffSummary", "pt-BR"));
  });
});
