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

const CHIP_KEYS: readonly MessageKey[] = [
  "module.up",
  "module.path",
  "module.tip",
  "module.tipSupport",
  "status.moduleName",
  "status.chipName",
  "design.child",
  "design.open",
  "empty.insideChipBlurb",
  "canvas.tipEmptyInside",
  "status.openModule",
  "status.upToParent",
  "status.chipSelected",
  "status.makeChipArmedStamp",
  "status.makeChipSealedPorts",
  "status.makeChipSealed",
  "toast.makeChipGoal",
  "toast.makeChipBlurb",
  "status.foundryInvTitle",
  "status.foundryInvHint",
  "status.armedModule",
  "status.stampNoBoard",
  "status.stampNeedFold",
  "status.stampWidth",
  "status.stampDone",
  "status.stampPartial",
  "chrome.stampModeGoal",
  "chrome.stampModeBlurb",
  "chrome.stampModeSupport",
  "chrome.stampModeCancel",
  "chrome.blueprintStampArm",
  "living.stampGuideGoal",
  "living.stampGuideBlurb",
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
    it(`${locale} gives chip hierarchy and placement direct instructions`, () => {
      for (const key of CHIP_KEYS) {
        const copy = uiText(key, locale);
        expect(copy, key).not.toMatch(
          /(?:Law|Lei):|Living Device|Dispositivo Vivo|Support FAQ|FAQ de Suporte|\bMIT\b|fabric|tecido|guts|entranhas|black.box|caixa.preta|\bsealed\b|\bselad[oa]\b|\bthe the\b/i,
        );
        expect(copy, key).toMatch(/[A-Za-zÀ-ÿ]/);
      }
      expect(uiText("status.moduleName", locale).replace("{n}", "1")).toBe("Chip 1");
      expect(uiText("chrome.stampModeBlurb", locale)).toMatch(/Esc/);
      expect(uiText("status.makeChipSealedPorts", locale)).toContain("{name}");
      expect(uiText("status.makeChipSealedPorts", locale)).toContain("{n}");
      expect(uiText("status.stampPartial", locale)).toContain("{need}");
    });
  }

  it("keeps raw evidence available without leaking it through the UI API", () => {
    expect(evidenceMessage("mission.testPass", "en")).toMatch(/^Law:/);
    expect(uiText("mission.testPass", "en")).toMatch(/PASS|lamp/i);
  });

  it("keeps the established module commands discoverable", () => {
    expect(uiText("cmd.makeChip", "en")).toBe("Make Chip from selection");
    expect(uiText("cmd.enterModule", "en")).toBe("Enter selected module");
    expect(uiText("cmd.exitModule", "en")).toBe("Exit to parent module");
  });

  it("distinguishes a saved blueprint ready to place from the added component outcome", () => {
    expect(uiText("status.blueprintSaved", "en").replace("{name}", "Stamp 1")).toBe(
      "Saved Stamp 1. Click the canvas to place a copy. Press Esc to cancel.",
    );
    expect(uiText("status.blueprintSaved", "pt-BR").replace("{name}", "Carimbo 1")).toBe(
      "Salvo Carimbo 1. Clique na área de edição para posicionar uma cópia. Esc cancela.",
    );
    expect(uiText("status.placeArmed", "en").replace("{name}", "Stamp 1")).toBe("Added Stamp 1");
    expect(uiText("status.placeArmed", "pt-BR").replace("{name}", "Carimbo 1")).toBe(
      "Adicionado Carimbo 1",
    );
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
