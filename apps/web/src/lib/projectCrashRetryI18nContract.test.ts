import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("project crash retry i18n", () => {
  it("ErrorBoundary retry uses t(project.retry) with EN+pt-BR catalogs", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const page = readFileSync(join(root, "src/pages/ProjectPage.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(page).toContain('data-studio-crash');
    expect(page).toContain('t("project.retry"');
    expect(page).not.toMatch(/>\s*Retry\s*</);
    expect(i18n.split('"project.retry"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("Tentar de novo");
  });
});
