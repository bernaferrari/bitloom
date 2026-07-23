import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const deck = readFileSync(join(here, "../../docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");

describe("pause Support FAQ + deck software-backed map", () => {
  it("pause exposes Support FAQ separate from Settings; deck maps code evidence", () => {
    expect(app).toMatch(/data-pause-support/);
    expect(app).toMatch(/data-pause-settings/);
    expect(app).toMatch(/data-settings-support/);
    // Settings does not force support open
    expect(app).toMatch(
      /data-pause-settings[\s\S]{0,200}setSettingsSupportOpen\(false\)/,
    );
    expect(app).toMatch(
      /data-pause-support[\s\S]{0,240}setSettingsSupportOpen\(true\)/,
    );
    expect(home).toMatch(/data-home-support/);
    expect(home.indexOf("data-home-support")).toBeLessThan(home.indexOf("data-reset-progress"));

    expect(t("pause.supportFaq", "en")).toMatch(/Support FAQ|softlock|MIT/i);
    expect(t("pause.supportFaq", "pt-BR")).toMatch(/Suporte|trava|MIT/i);
    expect(t("status.openSupportFaq", "en")).toMatch(/Support FAQ|Living Device/i);

    expect(deck).toMatch(/Software-backed map/);
    expect(deck).toMatch(/askWhyOnFail|data-fail-vector/);
    expect(deck).toMatch(/BOARD_FOUNDRY_ENDGAME/);
    expect(deck).toMatch(/Human-only for 90%/i);
  });
});
