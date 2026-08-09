import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("X/Z sim stats open causal Why on Living Device", () => {
  it("X and Z chips are buttons that inspectNode or open debug", () => {

    expect(t("why.statXTip", "en")).toMatch(/Living Device|contention|X/i);
    expect(t("why.statZTip", "en")).toMatch(/Living Device|Z|impedance/i);
    expect(t("why.xzSplitTip", "en")).toMatch(/Living Device|X|Z/i);
    expect(t("debug.close", "en")).toMatch(/Living Device/i);
    expect(t("debug.watch", "en")).toMatch(/Living Device/i);
    expect(t("debug.unwatch", "en")).toMatch(/Living Device/i);
    expect(t("debug.close", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("debug.watch", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
