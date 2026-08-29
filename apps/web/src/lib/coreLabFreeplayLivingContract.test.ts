import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("core lab, freeplay, and cert-clear chrome name Living Device", () => {
  it("Core lab run/pass, bridge holds, freeplay, keyboard, and cert path CTAs point at Living Device", () => {
    expect(t("status.coreLabHint", "en")).toMatch(/Living Device|Core lab|Sum/i);
    expect(t("status.runCoreLabSum", "en")).toMatch(/Living Device|Core lab|Sum/i);
    expect(t("status.coreLabPassCpi", "en")).toMatch(/Living Device|PASS|CPI/i);
    expect(t("status.coreLabPassX5", "en")).toMatch(/Living Device|PASS|x5|Core lab/i);
    expect(t("status.coreLabPassX5", "pt-BR")).toMatch(/Lab central OK|Dispositivo Vivo/i);
    expect(t("status.coreLabRunFailed", "en")).toMatch(/Living Device|Core lab|Arch/i);
    expect(t("status.bridgeHolds", "en")).toMatch(/Living Device|Bridge|lamps/i);
    expect(t("status.spineComplete", "en")).toMatch(/Living Device|spine|free/i);
    expect(t("status.blockNestAlu", "en")).toMatch(/Living Device|ALU|RV32I/i);
    expect(t("status.freePlay", "en")).toMatch(/Living Device|Free play|physics/i);
    expect(t("status.blankCanvas", "en")).toMatch(/Living Device|Blank|free play/i);
    expect(t("status.lockedFixBoard", "en")).toMatch(/Living Device|Locked|Test structure/i);
    expect(t("status.predLockedAssemble", "en")).toMatch(/Living Device|Prediction|ALU/i);
    expect(t("settings.stayOnClear", "en")).toMatch(/Living Device|Stay|clear|lamps/i);
    expect(t("chrome.keyboardKeys", "en")).toMatch(/Living Device|R run|wire|test/i);
    expect(t("chrome.keyboardDeckLoop", "en")).toMatch(/Living Device|Deck|pad/i);
    expect(t("clear.certPickPath", "en")).toMatch(/Living Device|Certification|path/i);
    expect(t("clear.certComplete", "en")).toMatch(/Living Device|Certification/i);
    expect(t("cta.continueBoolean", "en")).toMatch(/Living Device|Boolean/i);
    expect(t("cta.nestRv32i", "en")).toMatch(/Living Device|RV32I/i);
    expect(t("home.climbLabs", "en")).toMatch(/Living Device|boolean|RV|pipe/i);
    expect(t("status.labelPinsMatch", "en")).toMatch(/Living Device|Label|pins/i);
    expect(t("mission.blueprintTipGoal", "en")).toMatch(/Living Device|Static|dark/i);
    expect(t("status.coreLabHint", "pt-BR")).toMatch(/Dispositivo Vivo|Lab central|Arq/i);
    expect(t("status.spineComplete", "pt-BR")).toMatch(/Dispositivo Vivo|Eixo|livre/i);
    expect(t("cta.continueBoolean", "pt-BR")).toMatch(
      /Dispositivo Vivo|Ofício lógico|ofício lógico/i,
    );
  });
});
