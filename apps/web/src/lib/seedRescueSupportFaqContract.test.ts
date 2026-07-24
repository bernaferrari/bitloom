import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("first-hour seed rescue opens Support FAQ softlock topic", () => {
  it("seed rescue toast has Support FAQ button deep-linking softlock", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(app).toMatch(/data-seed-rescue-support-faq/);
    expect(app).toMatch(/coach\.seedRescueSupport/);
    expect(app).toMatch(/data-support-faq=\"softlock\"/);
    expect(app).toMatch(/setSettingsSupportOpen\(true\)/);
    expect(t("coach.seedRescueSupport", "en")).toMatch(/Support FAQ|Living Device|empty|rescue/i);
    expect(t("coach.seedRescueSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|placa|resgate/i);
  });
});
