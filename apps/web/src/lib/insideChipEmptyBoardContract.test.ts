import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("inside-chip empty board hierarchy pedagogy", () => {
  it("empty board switches to chip guts copy when module stack is non-empty", () => {
    expect(app).toMatch(/data-empty-board-title/);
    expect(app).toMatch(/empty\.insideChip/);
    expect(app).toMatch(/empty\.insideChipBlurb/);
    expect(app).toMatch(/moduleStack\(\)\.length > 0/);
    expect(t("empty.insideChip", "en")).toMatch(/chip guts|Inside chip/i);
    expect(t("empty.insideChipBlurb", "en")).toMatch(/Living Device|Up|black-box/i);
    expect(t("empty.insideChipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Subir|caixa-preta/i);
    expect(t("design.child", "en")).toMatch(/Child chip|chip/i);
    expect(t("design.child", "pt-BR")).toMatch(/Chip filho|chip/i);
    expect(t("design.open", "en")).toMatch(/guts|chip/i);
  });
});
