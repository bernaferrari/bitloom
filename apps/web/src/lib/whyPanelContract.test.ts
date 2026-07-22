import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Why / causal explain stranger surface", () => {
  it("exposes Why panel empty state, ask CTA, and explanation hooks via i18n", () => {
    expect(app).toMatch(/data-why-panel/);
    expect(app).toMatch(/t\("why\.title"/);
    expect(app).toMatch(/t\("why\.empty"/);
    expect(app).toMatch(/t\("why\.emptyTip"/);
    expect(app).toMatch(/data-why-run-ask/);
    expect(app).toMatch(/data-why-placeholder/);
    expect(app).toMatch(/data-why-explanation/);
    expect(app).toMatch(/data-ask-why/);
    expect(app).toMatch(/function askWhy/);
    expect(app).toMatch(/\["debug", "tab\.why"\]/);
    expect(app).not.toMatch(/>\s*Causal Why\s*</);
    expect(app).not.toMatch(/>\s*No live probes/);
    expect(t("why.title", "pt-BR")).not.toBe(t("why.title", "en"));
    expect(t("why.empty", "en").length).toBeGreaterThan(5);
    expect(t("why.emptyTip", "pt-BR").length).toBeGreaterThan(5);
  });
});
