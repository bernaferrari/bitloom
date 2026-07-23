import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("pause factory orientation tip", () => {
  it("pause overlay orients strangers to Living Device / demand / Make Chip", () => {
    expect(app).toMatch(/pause\.tipGoal/);
    expect(app).toMatch(/pause\.tipBlurb/);
    expect(app).toMatch(/data-pause-tip/);
    expect(t("pause.tipGoal", "en")).toMatch(/factory|device/i);
    expect(t("pause.tipBlurb", "en")).toMatch(/Living Device|Demand Dial|Make Chip/i);
    expect(t("pause.tipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|demanda|Make Chip/i);
    expect(t("pause.tipBlurb", "en")).toMatch(/Support FAQ|backup/i);
  });
});
