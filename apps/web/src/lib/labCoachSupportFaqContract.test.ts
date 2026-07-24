import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const dock = readFileSync(join(root, "apps/web/src/editor/LabCoachDock.tsx"), "utf8");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("lab coach dock self-serves Support FAQ via cs:open-support", () => {
  it("dispatches topic softlock and studio opens Support FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(dock).toMatch(/data-lab-coach-support-faq/);
    expect(dock).toMatch(/coach\.dockSupport/);
    expect(dock).toMatch(/cs:open-support/);
    expect(dock).toMatch(/topic:\s*"softlock"/);
    expect(app).toMatch(/cs:open-support/);
    expect(app).toMatch(/onOpenSupport/);
    expect(app).toMatch(/setSettingsSupportOpen\(true\)/);
    expect(t("coach.dockSupport", "en")).toMatch(/Support FAQ|Living Device|lab coach/i);
    expect(t("coach.dockSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|lab/i);
  });
});
