import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const i18n = readFileSync(join(here, "./i18n.ts"), "utf8");

describe("sim stats split X vs Z (MIT multi-drive pedagogy)", () => {
  it("does not lump floating Z into the X counter", () => {
    expect(app).toMatch(/data-sim-stat-x/);
    expect(app).toMatch(/data-sim-stat-z/);
    expect(app).toMatch(/data-sim-xz-tip/);
    expect(app).toMatch(/data-sim-stat-x-n/);
    expect(app).toMatch(/data-sim-stat-z-n/);
    // no combined unknown+floating display
    expect(app).not.toMatch(/s\(\)\.unknown\s*\+\s*s\(\)\.floating/);
    expect(i18n).toMatch(/why\.statXTip/);
    expect(i18n).toMatch(/why\.statZTip/);
    expect(i18n).toMatch(/why\.xzSplitTip/);
    expect(t("why.statXTip", "en")).toMatch(/contention|fight/i);
    expect(t("why.statZTip", "en")).toMatch(/high-impedance|undriven|Z/i);
    expect(t("why.xzSplitTip", "en")).toMatch(/X ≠ Z|X != Z|fight|silence/i);
    expect(t("why.statXTip", "pt-BR")).toMatch(/contenda|Dispositivo Vivo/i);
    expect(t("why.statZTip", "pt-BR")).toMatch(/impedância|impedancia|Dispositivo Vivo/i);
    expect(t("why.drivenHigh", "en")).toMatch(/Living Device/i);
  });
});
