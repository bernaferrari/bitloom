import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("width lab open coaches bit-slice factory on Living Device", () => {
  it("openMission sets widthOpen and tip blurb is not truncated", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/status\.widthOpen/);
    expect(app).toMatch(/const widthLab/);
    expect(app).toMatch(/data-width-wall-tip/);
    expect(app).toMatch(/alu-w|add-w|add2/);
    const en = t("width.tipBlurb", "en");
    expect(en).toMatch(/Living Device/i);
    expect(en).toMatch(/stamp|Make Chip|chain/i);
    expect(en).not.toMatch(/Don\\/);
    expect(en.length).toBeGreaterThan(40);
    expect(t("status.widthOpen", "en")).toMatch(/Living Device/i);
    expect(t("status.widthOpen", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("width.tipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.predMismatchHint", "en")).toMatch(/Living Device/i);
  });
});
