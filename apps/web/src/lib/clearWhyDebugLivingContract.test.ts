import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("clear toast, Why/debug, and menu residual chrome name Living Device", () => {
  it("clear why/holds, test label, run sim, and debug watch keep Living Device vocabulary", () => {
    expect(t("clear.whyHolds", "en")).toMatch(/Living Device|Why it holds/i);
    expect(t("clear.missionCleared", "en")).toMatch(/Living Device|MISSION CLEARED|law/i);
    expect(t("clear.kicker", "en")).toMatch(/Living Device|MISSION CLEARED/i);
    expect(t("clear.keepReviewing", "en")).toMatch(/Living Device|lamps|review/i);
    expect(t("clear.foldModule", "en")).toBe("Make Chip");
    expect(t("clear.foldHint", "en")).toMatch(/Living Device|stamp|demand/i);
    expect(t("clear.reviewBoard", "en")).toMatch(/Living Device|lamps|Mission|Quest/i);
    expect(t("mission.testLabel", "en")).toMatch(/Living Device|Test|lamps/i);
    expect(t("status.place", "en")).toMatch(/Living Device|Place|fabric/i);
    expect(t("status.factoryIsa", "en")).toMatch(/Living Device|Factory/i);
    expect(t("status.factoryCpi", "en")).toMatch(/Living Device|Factory|CPI/i);
    expect(t("module.path", "en")).toMatch(/Living Device|hierarchy|guts/i);
    expect(t("why.title", "en")).toMatch(/Living Device|Causal Why/i);
    expect(t("why.thisValue", "en")).toMatch(/Living Device|Why this value/i);
    expect(t("menu.runSim", "en")).toMatch(/Living Device|Run simulation/i);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("menu.saveBlueprint", "en")).toMatch(/Living Device|blueprint|stress/i);
    expect(t("menu.exportVhdl", "en")).toMatch(/Living Device|VHDL|netlist/i);
    expect(t("menu.copyVerilog", "en")).toMatch(/Living Device|Verilog|netlist/i);
    expect(t("debug.whyBadge", "en")).toMatch(/Living Device|why/i);
    expect(t("debug.watchlist", "en")).toMatch(/Living Device|Watchlist|nets/i);
    expect(t("debug.fanout", "en")).toMatch(/Living Device|fans out|gates/i);
    expect(t("debug.deltaCycles", "en")).toMatch(/Living Device|delta/i);
    expect(t("mission.prereqSoftGapHint", "en")).toMatch(/Living Device|playable|bumpier/i);
    expect(t("home.certifyFirst", "en")).toMatch(/Living Device|Certify|spine/i);
    expect(t("home.enterPath", "en")).toMatch(/Living Device|path|factory/i);
    expect(t("share.logisim", "en")).toMatch(/Living Device|Logisim|fabric/i);
    expect(t("clear.whyHolds", "pt-BR")).toMatch(/Dispositivo Vivo|Por que|segura/i);
    expect(t("clear.missionCleared", "pt-BR")).toMatch(/Dispositivo Vivo|MISSÃO|lei/i);
    expect(t("menu.runSim", "pt-BR")).toMatch(/Dispositivo Vivo|Rodar|simulação/i);
    expect(t("why.thisValue", "pt-BR")).toMatch(/Dispositivo Vivo|Por que|valor/i);
    expect(t("debug.watchlist", "pt-BR")).toMatch(/Dispositivo Vivo|observação|nets/i);
  });
});
