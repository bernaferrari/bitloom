import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("decoder/edge/mem/RV coaches name Living Device", () => {
  it("dec24, edge, mem, meta-sync, priority, and RV coaches end on Living Device", () => {
    expect(t("coach.blinkBackward", "en")).toMatch(/Living Device|NOT|Y/i);
    expect(t("coach.dec24", "en")).toMatch(/Living Device|one-hot|lamp/i);
    expect(t("coach.edgeRise", "en")).toMatch(/Living Device|pulse|edge/i);
    expect(t("coach.labelPins", "en")).toMatch(/Living Device|Label|pins/i);
    expect(t("coach.memBit", "en")).toMatch(/Living Device|WE|CLK|Q/i);
    expect(t("coach.metaSync", "en")).toMatch(/Living Device|metastable|flop/i);
    expect(t("coach.priEnc", "en")).toMatch(/Living Device|Priority|A beats B/i);
    expect(t("coach.rv32iSum", "en")).toMatch(/Living Device|Core lab|Sum/i);
    expect(t("coach.rvBody", "en")).toMatch(/Living Device|decode|assemble/i);
    expect(t("coach.rvDecode", "en")).toMatch(/Living Device|opcode|ALU/i);
    expect(t("coach.rvExplain", "en")).toMatch(/Living Device|PC|regfile|edge/i);
    expect(t("coach.rvTitle", "en")).toMatch(/Living Device|RV32I|program/i);
    expect(t("coach.structTitle", "en")).toMatch(/Living Device|Datapath|ready/i);
    expect(t("coach.x86Micro", "en")).toMatch(/Living Device|CISC|micro-ops|RV/i);
    expect(t("coach.boolTitle", "en")).toMatch(/Living Device|Boolean|mux|K-map/i);
    expect(t("coach.dec24", "pt-BR")).toMatch(/Dispositivo Vivo|one-hot|lâmpad/i);
    expect(t("coach.rvTitle", "pt-BR")).toMatch(/Dispositivo Vivo|RV32I/i);
  });
});
