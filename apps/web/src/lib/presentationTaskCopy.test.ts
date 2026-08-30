import { describe, expect, it } from "vitest";
import { evidenceMessage, uiText, type LocaleId, type MessageKey } from "./i18n";

const TASK_KEYS: readonly MessageKey[] = [
  "mission.testPass",
  "mission.testFail",
  "agent.accept",
  "status.missionCleared",
  "settings.closeAria",
  "settings.softlockTipSupport",
  "assessment.submit",
];

describe("presentation task copy", () => {
  for (const locale of ["en", "pt-BR"] satisfies readonly LocaleId[]) {
    it(`${locale} keeps an action or outcome without exposing evidence scaffolding`, () => {
      for (const key of TASK_KEYS) {
        const copy = uiText(key, locale);
        expect(copy, key).not.toMatch(/^(?:Law|Lei):/i);
        expect(copy, key).not.toMatch(/Living Device|Dispositivo Vivo/i);
        expect(copy, key).not.toMatch(/Support FAQ|FAQ de Suporte/i);
        expect(copy, key).toMatch(/[A-Za-zÀ-ÿ]/);
      }
    });
  }

  it("keeps raw evidence available without leaking it through the UI API", () => {
    expect(evidenceMessage("mission.testPass", "en")).toMatch(/^Law:/);
    expect(uiText("mission.testPass", "en")).toMatch(/PASS|lamp/i);
  });

  it("uses action-only accessible names and one compact Living Device status", () => {
    expect(
      [
        "chrome.home",
        "settings.muteSounds",
        "chrome.pauseStudio",
        "chrome.share",
        "rail.inspector",
        "chrome.canvasControls",
      ].map((key) => uiText(key as MessageKey, "en")),
    ).toEqual(["Home", "Mute sounds", "Pause simulation", "Share", "Inspector", "Board controls"]);
    expect(
      `${uiText("status.partsWires", "en").replace("{p}", "3").replace("{w}", "2")} · ${uiText("status.settledDeltas", "en").replace("{n}", "2")}`,
    ).toBe("3 parts, 2 wires · Settled in 2Δ");
    expect(
      ["settings.studio", "settings.title", "settings.close", "settings.closeAria"].map((key) =>
        uiText(key as MessageKey, "en"),
      ),
    ).toEqual(["Studio", "Settings", "Close", "Close settings"]);
  });

  it("preserves unknown dynamic keys for caller fallbacks", () => {
    const unknown = "coach.domain.future" as MessageKey;
    expect(uiText(unknown, "en")).toBe(unknown);
  });
});
