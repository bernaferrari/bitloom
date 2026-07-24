import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("settings/offline/layers/ghost/celebrate chrome self-serve Support FAQ", () => {
  it("deep-links softlock deck crash hierarchy factory progress topics", () => {
    for (const id of ["softlock", "deck", "crash", "hierarchy", "factory", "progress"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }
    expect(app).toMatch(/data-settings-softlock-tip-support-faq/);
    expect(app).toMatch(/data-settings-deck-tip-support-faq/);
    expect(app).toMatch(/data-settings-studio-tip-support-faq/);
    expect(app).toMatch(/data-settings-backup-tip-support-faq/);
    expect(app).toMatch(/data-offline-support-faq/);
    expect(app).toMatch(/data-layers-tip-support-faq/);
    expect(app).toMatch(/data-ghost-tip-support-faq/);
    expect(app).toMatch(/data-celebrate-tip-support-faq/);
    expect(app).toMatch(/data-support-faq=\"softlock\"/);
    expect(app).toMatch(/data-support-faq=\"deck\"/);
    expect(app).toMatch(/data-support-faq=\"crash\"/);
    expect(app).toMatch(/data-support-faq=\"hierarchy\"/);
    expect(app).toMatch(/data-support-faq=\"factory\"/);
    expect(app).toMatch(/data-support-faq=\"progress\"/);
    expect(t("settings.softlockTipSupport", "en")).toMatch(/Support FAQ|softlock|Living Device/i);
    expect(t("settings.softlockTipSupport", "pt-BR")).toMatch(/FAQ de Suporte|softlock|Dispositivo Vivo/i);
    expect(t("settings.deckTipSupport", "en")).toMatch(/Support FAQ|Deck|Living Device/i);
    expect(t("banner.offlineSupport", "en")).toMatch(/Support FAQ|offline|Living Device/i);
    expect(t("layers.tipSupport", "en")).toMatch(/Support FAQ|floor|Living Device/i);
    expect(t("ghost.tipSupport", "en")).toMatch(/Support FAQ|ghost|Living Device/i);
    expect(t("celebrate.tipSupport", "en")).toMatch(/Support FAQ|clear|Living Device/i);
    expect(t("settings.backupTipSupport", "pt-BR")).toMatch(/FAQ de Suporte|backup|Dispositivo Vivo/i);
  });
});
