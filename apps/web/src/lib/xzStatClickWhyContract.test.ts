import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("X/Z sim stats open causal Why on Living Device", () => {
  it("X and Z chips are buttons that inspectNode or open debug", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/<button[\s\S]{0,220}data-sim-stat-x/);
    expect(app).toMatch(/<button[\s\S]{0,220}data-sim-stat-z/);
    expect(app).toMatch(/data-sim-stat-x[\s\S]{0,600}inspectNode\(/);
    expect(app).toMatch(/data-sim-stat-z[\s\S]{0,600}inspectNode\(/);
    expect(app).toMatch(/why\.statXTip/);
    expect(app).toMatch(/why\.statZTip/);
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
