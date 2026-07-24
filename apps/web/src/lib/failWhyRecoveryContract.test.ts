import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("fail toast opens Why on Living Device", () => {
  it("fail recovery exposes Why CTA that warms sim and opens debug tab", () => {
    expect(app.match(/data-fail-open-why/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(app).toMatch(/setInspectorTab\("debug"\)/);
    expect(app).toMatch(/data-fail-recovery/);
    expect(t("chrome.whyPanel", "en")).toMatch(/Living Device|Why/i);
    expect(t("chrome.whyPanel", "pt-BR")).toMatch(/Dispositivo Vivo|Por quê/i);
    expect(t("cta.openQuestHint", "en")).toMatch(/Living Device|Mission/i);
    expect(t("status.readCoachTip", "en")).toMatch(/Living Device|coach/i);
    expect(t("fail.badPrefix", "en")).toMatch(/Living Device|bad/i);
    expect(t("fail.inPrefix", "en")).toMatch(/Living Device|in /i);
    expect(t("share.tipBlurb", "en")).toMatch(/Living Device|local|PNG/i);
    expect(t("share.tipGoal", "en")).toMatch(/Living Device|local-first/i);
    expect(t("share.cardLine", "en")).toMatch(/Living Device|parts|wires/i);
    expect(t("settings.deckTipGoal", "en")).toMatch(/Living Device|Deck|Support FAQ/i);
    expect(t("settings.mute", "en")).toMatch(/Living Device|Mute|chime/i);
    expect(t("props.inputWave", "en")).toMatch(/Living Device|waveform|stimulus/i);
  });
});
