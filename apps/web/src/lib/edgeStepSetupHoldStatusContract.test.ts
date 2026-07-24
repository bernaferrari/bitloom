import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { analyzeEdgeTiming } from "./foundryFloor";

describe("Edge step promotes setup/hold risk onto Living Device status", () => {
  it("stepClockEdge analyzes wave and coach labels name Living Device", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/function stepClockEdge[\s\S]{0,2200}analyzeEdgeTiming\(/);
    expect(app).toMatch(/function stepClockEdge[\s\S]{0,2200}coach\.code === "setup"/);
    expect(app).toMatch(/function stepClockEdge[\s\S]{0,2200}coach\.code === "hold"/);
    expect(t("coach.setupFail", "en")).toMatch(/Living Device/i);
    expect(t("coach.holdFail", "en")).toMatch(/Living Device/i);
    expect(t("coach.setupFail", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("coach.holdFail", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    const coach = analyzeEdgeTiming([
      { t: 1, edge: "tick", values: { D: "0", CLK: "0", Q: "0" } },
      { t: 2, edge: "tick", values: { D: "1", CLK: "0", Q: "0" } },
      { t: 3, edge: "rise", values: { D: "1", CLK: "1", Q: "1" } },
      { t: 4, edge: "tick", values: { D: "0", CLK: "1", Q: "1" } },
    ] as never);
    expect(coach.blurb).toMatch(/Living Device/i);
  });
});
