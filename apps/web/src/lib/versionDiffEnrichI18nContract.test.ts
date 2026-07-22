import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("version diff enrich + ghost labels i18n", () => {
  it("builds localized rich version diffs and ghost part labels", () => {
    expect(app).toMatch(/versions\.diffSummary/);
    expect(app).toMatch(/const rich = \{/);
    expect(app).toMatch(/setVersionDiff\(rich/);
    expect(app).toMatch(
      /label:\s*\n\s*p\.label \|\|\s*\n\s*componentCopy\(p\.typeId, localeId\(\)/,
    );
    expect(t("versions.diffSummary", "en")).toMatch(/\{added\}/);
    expect(t("versions.diffSummary", "pt-BR")).toMatch(/\{added\}/);
  });
});
