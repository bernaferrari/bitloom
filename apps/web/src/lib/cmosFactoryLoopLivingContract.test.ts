import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("CMOS depth + factory chain/clock name Living Device", () => {
  it("forge rails and post-chain/clock handoffs are not bare stubs", () => {
    expect(t("cmos.forgeTip", "en")).toMatch(/Living Device/i);
    expect(t("cmos.networkTip", "en")).toMatch(/Living Device/i);
    expect(t("cmos.pmos", "en")).toMatch(/Living Device/i);
    expect(t("cmos.nmos", "en")).toMatch(/Living Device/i);
    expect(t("cmos.vdd", "en")).toMatch(/Living Device/i);
    expect(t("cmos.gnd", "en")).toMatch(/Living Device/i);
    expect(t("cmos.stimulus", "en")).toMatch(/Living Device/i);
    expect(t("cmos.push", "en")).toMatch(/Living Device/i);
    expect(t("status.makeChipArmedStamp", "en")).toMatch(/Living Device/i);
    expect(t("cmos.forgeTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("cmos.pmos", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.makeChipArmedStamp", "pt-BR")).toMatch(/Dispositivo Vivo/i);

  });
});
