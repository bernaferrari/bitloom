import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("compact rail chrome self-serves Support FAQ softlock", () => {
  it("keeps one-capsule tip and deep-links softlock on Living Device", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(app).toMatch(/data-rail-compact-support-faq/);
    expect(app).toMatch(/rail\.compactSupport/);
    expect(app).toMatch(/data-support-faq=\"softlock\"/);
    expect(app).toMatch(/data-rail-chrome-compact/);
    expect(app).toMatch(/!showFullRailChrome\(\)/);
    expect(t("rail.compactSupport", "en")).toMatch(/Support FAQ|compact|Living Device|rail/i);
    expect(t("rail.compactSupport", "pt-BR")).toMatch(/FAQ de Suporte|compact|Dispositivo Vivo|trilho/i);
    expect(t("rail.oneCapsule", "en")).toMatch(/Living Device/i);
  });
});
