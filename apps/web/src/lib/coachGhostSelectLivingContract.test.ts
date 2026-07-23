import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("remaining coaches, ghost bill, and select/export chrome name Living Device", () => {
  it("width/counter/cache/ROM/ALU coaches and select/export status keep Living Device vocabulary", () => {
    expect(t("coach.widthTitle", "en")).toMatch(/Living Device|Width|Make Chip|stamp/i);
    expect(t("coach.widthBody", "en")).toMatch(/Living Device|Width|Make Chip|lamps/i);
    expect(t("coach.counter", "en")).toMatch(/Living Device|Binary|Q lamps|Stamp/i);
    expect(t("coach.cacheHit", "en")).toMatch(/Living Device|Hit|miss|lamps/i);
    expect(t("coach.cmpGt", "en")).toMatch(/Living Device|A>B|rows/i);
    expect(t("coach.romLut", "en")).toMatch(/Living Device|ROM|Probe/i);
    expect(t("coach.plaMajority", "en")).toMatch(/Living Device|Majority|cover/i);
    expect(t("coach.aluWidth", "en")).toMatch(/Living Device|OP|bit lamp/i);
    expect(t("coach.mutexMultiHot", "en")).toMatch(/Living Device|multi-hot|lamps/i);
    expect(t("coach.transferIff", "en")).toMatch(/Living Device|VALID|READY|handshake/i);
    expect(t("coach.abCellsGray", "en")).toMatch(/Living Device|Gray|K-map|dark/i);
    expect(t("coach.clickToWire", "en")).toMatch(/Living Device|pins|lamps/i);
    expect(t("ghost.tipGoal", "en")).toMatch(/Living Device|Ghost|bill/i);
    expect(t("ghost.tipBlurb", "en")).toMatch(/Living Device|MIT|gates|demand/i);
    expect(t("status.clockTreeDone", "en")).toMatch(/Living Device|Clock tree|edge/i);
    expect(t("status.codeBlackbox", "en")).toMatch(/Living Device|black box|pins/i);
    expect(t("status.selectGhost", "en")).toMatch(/Living Device|ghost|fabric/i);
    expect(t("status.starlarkResult", "en")).toMatch(/Living Device|Starlark|fabric/i);
    expect(t("status.fsmEdit", "en")).toMatch(/Living Device|FSM|lamps/i);
    expect(t("status.verilogStructural", "en")).toMatch(/Living Device|Verilog|netlist/i);
    expect(t("settings.keymap.controller", "en")).toMatch(/Living Device|Controller|R runs/i);
    expect(t("quiz.supportTipGoal", "en")).toMatch(/Living Device|Why|Support/i);
    expect(t("home.pathsTitle", "en")).toMatch(/Living Device|Architecture|factory/i);
    expect(t("coach.counter", "pt-BR")).toMatch(/Dispositivo Vivo|Contagem|lâmpadas/i);
    expect(t("coach.aluWidth", "pt-BR")).toMatch(/Dispositivo Vivo|lei OP|lâmpada/i);
    expect(t("ghost.tipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|MIT|portas|demanda/i);
    expect(t("status.starlarkResult", "pt-BR")).toMatch(/Dispositivo Vivo|Starlark|tecido/i);
  });
});
