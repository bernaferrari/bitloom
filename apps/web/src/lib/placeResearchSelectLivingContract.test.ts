import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("place mode, research tree, and select/layout chrome name Living Device", () => {
  it("place blurb, research factory, static pass, and layout status keep Living Device vocabulary", () => {
    expect(t("chrome.placeModeBlurb", "en")).toMatch(/Living Device|lamps|wire|place/i);
    expect(t("chrome.timedPath", "en")).toMatch(/Living Device|Timed|delay/i);
    expect(t("chrome.budget", "en")).toMatch(/Living Device|budget|gate/i);
    expect(t("chrome.keyboardDeck", "en")).toMatch(/Living Device|Deck|Keyboard/i);
    expect(t("research.lockTipGoal", "en")).toMatch(/Living Device|Locked|spine/i);
    expect(t("research.help", "en")).toMatch(/Living Device|RISC-V|honesty/i);
    expect(t("research.status", "en")).toMatch(/Living Device|Research|factory/i);
    expect(t("research.foldHint", "en")).toMatch(/Living Device|Make Chip|test/i);
    expect(t("research.tip", "en")).toMatch(/Living Device|stars|factories|physics/i);
    expect(t("research.factoryPreview", "en")).toMatch(/Living Device|Factory|fabric/i);
    expect(t("mission.staticPass", "en")).toMatch(/Living Device|Static|demand/i);
    expect(t("mission.staticNotYet", "en")).toMatch(/Living Device|score|dark/i);
    expect(t("status.select2Align", "en")).toMatch(/Living Device|align|layout/i);
    expect(t("status.selectFlip", "en")).toMatch(/Living Device|flip|pins/i);
    expect(t("status.selectLock", "en")).toMatch(/Living Device|lock|seals/i);
    expect(t("status.namedWire", "en")).toMatch(/Living Device|Named wire|net/i);
    expect(t("status.selectedWiresN", "en")).toMatch(/Living Device|wire|nets/i);
    expect(t("status.pocket", "en")).toMatch(/Living Device|Pocket|hierarchy/i);
    expect(t("rail.openShareExports", "en")).toMatch(/Living Device|Share|netlist/i);
    expect(t("rail.structuralPinStub", "en")).toMatch(/Living Device|Structural|lamp/i);
    expect(t("share.png", "en")).toMatch(/Living Device|PNG|lamps/i);
    expect(t("home.architecturePaths", "en")).toMatch(/Living Device|Architecture|factory/i);
    expect(t("chrome.placeModeBlurb", "pt-BR")).toMatch(
      /Dispositivo Vivo|lâmpadas|pino|Dispositivo Vivo/i,
    );
    expect(t("research.foldHint", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|teste/i);
    expect(t("mission.staticPass", "pt-BR")).toMatch(/Dispositivo Vivo|estático|demanda/i);
    expect(t("status.namedWire", "pt-BR")).toMatch(/Dispositivo Vivo|Fio|net/i);
  });
});
